import { unknown } from "zod";
import { fastAPIClient } from "../../integrations/fastApi/fastapi.client.js";
import { groqClient } from "../../integrations/groq/groq.client.js";
import { r2Client } from "../../integrations/storage/r2.client.js";
import type { ActionRefService } from "../action-reference/actionRef.service.js";
import type { ActionReference } from "../action-reference/actionRef.types.js";
import type { GroqAnalysis } from "../diagnosis/diagnosis.types.js";
import { diagnosisService } from "../diagnosis/index.js";
import { VideoRepository } from "./video.repository.js";
import type { WeatherService } from "../weather/weather.service.js";

const CROP_LABELS: Record<string, string> = {
  eggplant_leaf: "talong",
  tomato_leaf: "kamatis",
  tomato_lear: "kamatis",
  chili_leaves: "sili",
  potato_leaf: "patatas",
};

/** Action refs are stored with a leading slash; tolerate both forms. */
const normalizeActionRef = (value: string): string => {
  const trimmed = value.trim();
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

/**
 * Collects every action command the LLM used, resolves it against the records
 * read from `action_reference`, and attaches the unique records to the
 * analysis. Unknown refs are dropped instead of being persisted as dangling
 * pointers.
 */
const attachActionReferences = (
  analysis: GroqAnalysis,
  references: ActionReference[],
): GroqAnalysis => {
  const byActionRef = new Map(
    references.map((reference) => [
      normalizeActionRef(reference.actionRef),
      reference,
    ]),
  );

  const used: ActionReference[] = [];
  const seen = new Set<string>();

  const recommendations = analysis.recommendations.map((recommendation) => {
    if (!recommendation.actionRef) return recommendation;

    const key = normalizeActionRef(recommendation.actionRef);
    const reference = byActionRef.get(key);

    if (!reference) return { text: recommendation.text };

    if (!seen.has(key)) {
      seen.add(key);
      used.push(reference);
    }

    return { ...recommendation, actionRef: reference.actionRef };
  });

  return { ...analysis, recommendations, actions: used };
};

export class AIProcessingService {
  constructor(
    private readonly videoRepository: VideoRepository,
    private readonly weatherService: WeatherService,
    private readonly actionRefService: ActionRefService,
  ) {}

  async processVideo(videoId: string): Promise<unknown> {
    try {
      if (!videoId) throw new Error("Video Id is missing");

      const video = await this.videoRepository.videoUpdateStatus(videoId, {
        status: "processing",
        processedAt: new Date(Date.now()),
      });

      if (!video) throw new Error("video not found");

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
          crop: CROP_LABELS[detection.crop] ?? "unknown",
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

      await this.videoRepository.videoUpdateStatus(videoId, {
        status: "completed",
      });

      return processResult;
      //then return if successfully requested
    } catch (error) {
      console.log(`AI processing Error: ${error}`);

      // Never leave the video stuck in "processing": the UI polls this status.
      if (videoId) {
        await this.videoRepository
          .videoUpdateStatus(videoId, { status: "failed" })
          .catch((updateError: unknown) => {
            console.log(
              `Failed to mark video ${videoId} as failed:`,
              updateError,
            );
          });
      }

      throw error;
    }
  }
}
