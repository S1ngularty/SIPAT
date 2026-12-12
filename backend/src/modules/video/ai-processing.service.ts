import { fastAPIClient } from "../../integrations/fastApi/fastapi.client.js";
import { groqClient } from "../../integrations/groq/groq.client.js";
import { r2Client } from "../../integrations/storage/r2.client.js";
import type { ActionRefService } from "../action-reference/actionRef.service.js";
import type { GroqAnalysis } from "../diagnosis/diagnosis.types.js";
import {
  attachActionReferences,
  normalizeCropLabel,
} from "../diagnosis/analysis.util.js";
import { diagnosisService } from "../diagnosis/index.js";
import { notificationService } from "../notification/index.js";
import { publishVideoUpdate } from "../realtime/realtime.publisher.js";
import { VideoRepository } from "./video.repository.js";
import type { WeatherService } from "../weather/weather.service.js";

export class AIProcessingService {
  constructor(
    private readonly videoRepository: VideoRepository,
    private readonly weatherService: WeatherService,
    private readonly actionRefService: ActionRefService,
  ) {}

  async processVideo(videoId: string): Promise<unknown> {
    // Kept outside the try block so the catch can still tell the owner which
    // upload failed, even if the failure happened after the status update.
    let owner: { userId: string; fileName: string } | null = null;

    try {
      if (!videoId) throw new Error("Video Id is missing");

      const video = await this.videoRepository.videoUpdateStatus(videoId, {
        status: "processing",
        processedAt: new Date(Date.now()),
      });

      if (!video) throw new Error("video not found");

      owner = {
        userId: video.userId,
        fileName: video.originalFileName,
      };

      publishVideoUpdate({
        videoId: video._id.toString(),
        status: video.status,
      });

      const downloadUrl = await r2Client.createDownloadUrl(
        video.storageKey,
        300,
      );

      if (!downloadUrl) throw new Error("failed to general download url");

      // Detection and weather are independent, so fetch them together. Weather
      // is optional context: a provider outage must never fail an analysis.
      const [processResult, weather] = await Promise.all([
        fastAPIClient.aiProcess({
          storage_key: video.storageKey,
          video_url: downloadUrl,
        }),
        this.weatherService
          .getCurrentWeather(
            video.location
              ? {
                  latitude: video.location.latitude,
                  longitude: video.location.longitude,
                }
              : {},
          )
          .catch((error: unknown) => {
            console.log(`Weather lookup failed for video ${videoId}:`, error);
            return null;
          }),
      ]);

      console.log("processed result log:", processResult);
      console.log("weather context log:", weather);

      if (!processResult?.success) {
        throw new Error(`AI service failed to process the video: ${videoId}`);
      }

      let groqContent: GroqAnalysis | null | undefined;
      if (processResult.results?.length) {
        const normalizeResult = processResult.results?.map((detection) => ({
          ...detection,
          crop: normalizeCropLabel(detection.crop),
        }));

        // Action commands are optional context: a failed lookup must not block
        // the analysis, it only means no action references can be attached.
        const actionReferences = await this.actionRefService
          .findAll()
          .catch((error: unknown) => {
            console.log(
              `Action reference lookup failed for video ${videoId}:`,
              error,
            );
            return [];
          });

        groqContent = await groqClient.getGroqChatCompletion(
          normalizeResult,
          weather,
          actionReferences,
        );

        if (groqContent) {
          groqContent = attachActionReferences(groqContent, actionReferences);
        }
      }

      const diagnosisData =
        processResult?.results?.map((item) => ({
          trackId: Number(item.track_id),
          crop: item.crop,
          condition: item.condition,
          confidence: Number(item.confidence),
          duration: Number(item.duration),
          observations: Number(item.observations),
          evidenceKey: item.evidence_key,
        })) ?? [];

      console.log("Diagnosis Data ", diagnosisData);

      const createDiagnosis = await diagnosisService.createDiagnosis({
        videoId,
        results: diagnosisData,
        analysis: groqContent ?? null,
      });

      if (!createDiagnosis)
        throw new Error(
          `Failed to create the Diagnosis with video ID: ${videoId}`,
        );

      const completedVideo = await this.videoRepository.videoUpdateStatus(
        videoId,
        {
          status: "completed",
        },
      );

      if (completedVideo) {
        publishVideoUpdate({
          videoId: completedVideo._id.toString(),
          status: completedVideo.status,
        });
      }

      // In-app notification + push. Best-effort by design: `notify` swallows
      // provider errors so a push outage never flips a finished analysis.
      await notificationService
        .notifyAnalysisCompleted({
          userId: video.userId,
          videoId,
          diagnosisId: createDiagnosis._id.toString(),
          fileName: video.originalFileName,
        })
        .catch((error: unknown) => {
          console.log(
            `Failed to notify the owner of video ${videoId}:`,
            error,
          );
        });

      return processResult;
      //then return if successfully requested
    } catch (error) {
      console.log(`AI processing Error: ${error}`);

      // Never leave the video stuck in "processing": the UI polls this status.
      if (videoId) {
        try {
          const failedVideo = await this.videoRepository.videoUpdateStatus(
            videoId,
            { status: "failed" },
          );

          if (failedVideo) {
            publishVideoUpdate({
              videoId: failedVideo._id.toString(),
              status: failedVideo.status,
            });
          }
        } catch (updateError) {
          console.log(
            `Failed to mark video ${videoId} as failed:`,
            updateError,
          );
        }

        if (owner) {
          await notificationService
            .notifyAnalysisFailed({
              userId: owner.userId,
              videoId,
              fileName: owner.fileName,
            })
            .catch((notifyError: unknown) => {
              console.log(
                `Failed to notify the owner of video ${videoId}:`,
                notifyError,
              );
            });
        }
      }

      throw error;
    }
  }
}
