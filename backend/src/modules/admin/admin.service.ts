import { Types } from "mongoose";
import type { PipelineStage } from "mongoose";

import { r2Client } from "../../integrations/storage/r2.client.js";
import { groqClient } from "../../integrations/groq/groq.client.js";
import { actionRefService } from "../action-reference/index.js";
import {
  attachActionReferences,
  canonicalCropKey,
  toGroqDetection,
} from "../diagnosis/analysis.util.js";
import { DiagnosisModel } from "../diagnosis/diagnosis.model.js";
import type {
  Diagnosis,
  DiagnosisResult,
  GroqAnalysis,
} from "../diagnosis/diagnosis.types.js";
import { evidenceCorrectionRepository } from "../evidence-correction/index.js";
import { UserModel } from "../user/user.model.js";
import { VideoModel } from "../video/video.model.js";
import type { VideoStatus } from "../video/video.types.js";
import { weatherService } from "../weather/index.js";
import type {
  AdminDashboard,
  AdminDashboardRange,
  AdminDashboardStats,
  AdminFarmerListResult,
  AdminFindingOccurrence,
  AdminMapPoint,
  AdminRecentVideo,
  AdminVideoDetail,
  AdminVideoListResult,
  AdminVideoQuery,
  AdminFarmerQuery,
  AdminVideoListItem,
  EvidenceMutationResult,
  LeanFarmer,
  LeanVideo,
  ReanalysisResult,
} from "./admin.types.js";

interface StatusCountRow {
  _id: VideoStatus;
  count: number;
}

interface FindingCountRow {
  _id: string;
  count: number;
}

interface DiagnosisFacetRows {
  total: { count: number }[];
  conditions: FindingCountRow[];
  crops: FindingCountRow[];
}

interface MapRow {
  _id: Types.ObjectId;
  farmerName: string;
  latitude: number;
  longitude: number;
  status: VideoStatus;
  createdAt: Date;
  results: DiagnosisResult[];
}

interface VideoListRow {
  _id: Types.ObjectId;
  userId: string;
  farmerName: string;
  farmerEmail?: string;
  originalFileName: string;
  status: VideoStatus;
  location?: LeanVideo["location"];
  thumbnailStorageKey?: string | null;
  createdAt: Date;
  processedAt?: Date | null;
  diagnosisId?: Types.ObjectId | null;
  diagnosisName?: string;
  analysisSummary?: string | null;
  results: DiagnosisResult[];
}

interface FarmerRow {
  _id: Types.ObjectId;
  clerkId: string;
  name: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date | null;
  videoCount: number;
  completedCount: number;
  lastVideoAt?: Date | null;
}

const DASHBOARD_RANGE_HOURS: Record<AdminDashboardRange, number | null> = {
  "24h": 24,
  "3d": 72,
  "7d": 168,
  "30d": 720,
  all: null,
};

const dashboardRangeStart = (range: AdminDashboardRange): Date | null => {
  const hours = DASHBOARD_RANGE_HOURS[range];

  return hours === null
    ? null
    : new Date(Date.now() - hours * 60 * 60 * 1000);
};

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPercentage = (count: number, total: number): number =>
  total === 0 ? 0 : Math.round((count / total) * 1000) / 10;

const toOccurrences = (
  rows: FindingCountRow[],
  total: number,
): AdminFindingOccurrence[] =>
  rows.map((row) => ({
    label: row._id,
    count: row.count,
    percentage: toPercentage(row.count, total),
  }));

/**
 * Older diagnoses stored raw or human-readable crop labels while newer ones
 * store the localized label. Merge all forms so the crop mix reports one row
 * per crop.
 */
const mergeCropRows = (rows: FindingCountRow[]): FindingCountRow[] => {
  const merged = new Map<string, number>();

  for (const row of rows) {
    const key = canonicalCropKey(row._id);
    merged.set(key, (merged.get(key) ?? 0) + row.count);
  }

  return [...merged.entries()]
    .map(([label, count]) => ({ _id: label, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 6);
};

const topResult = (results: DiagnosisResult[]): DiagnosisResult | null =>
  results.reduce<DiagnosisResult | null>(
    (best, result) =>
      best === null || result.confidence > best.confidence ? result : best,
    null,
  );

const hasCoordinates = (video: {
  location?: { latitude: number; longitude: number } | null | undefined;
}): boolean =>
  typeof video.location?.latitude === "number" &&
  typeof video.location?.longitude === "number";

const assertObjectId = (value: string, label: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${label}`);
  }

  return new Types.ObjectId(value);
};

/**
 * Read-only city-wide data for the admin workspace, plus the narrow evidence
 * correction flow. All reporting data comes from the existing `users`,
 * `videos`, and `diagnoses` collections; no barangay or technician fields are
 * involved.
 */
export class AdminService {
  async getDashboard(
    range: AdminDashboardRange = "7d",
  ): Promise<AdminDashboard> {
    const since = dashboardRangeStart(range);
    const videoMatch: Record<string, unknown> = since
      ? { createdAt: { $gte: since } }
      : {};

    const [
      statusRows,
      totalFarmers,
      diagnosisRows,
      mapRows,
      recentRows,
      locatedVideos,
    ] = await Promise.all([
      VideoModel.aggregate<StatusCountRow>([
        { $match: videoMatch },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      this.countFarmers(videoMatch),
      this.getDiagnosisRows(since),
      this.getMapRows(since),
      this.getRecentRows(since),
      this.countLocatedVideos(videoMatch),
    ]);

    const { total: totalDiagnoses, conditions: conditionRows, crops: cropRows } =
      diagnosisRows;

    const statusCount = (status: VideoStatus): number =>
      statusRows.find((row) => row._id === status)?.count ?? 0;

    const totalVideos = statusRows.reduce((sum, row) => sum + row.count, 0);
    const completedVideos = statusCount("completed");
    const queuedVideos = statusCount("uploaded");
    const processingVideos = statusCount("processing");
    const failedVideos = statusCount("failed") + statusCount("cancelled");
    const unlocatedVideos = Math.max(totalVideos - locatedVideos, 0);

    const totalFindings = conditionRows.reduce(
      (sum, row) => sum + row.count,
      0,
    );

    const stats: AdminDashboardStats = {
      totalVideos,
      completedVideos,
      queuedVideos,
      processingVideos,
      failedVideos,
      totalFarmers,
      totalDiagnoses,
      totalFindings,
      locatedVideos,
      unlocatedVideos,
      locationCoveragePct: toPercentage(locatedVideos, totalVideos),
      completedPct: toPercentage(completedVideos, totalVideos),
    };

    const mapPoints: AdminMapPoint[] = mapRows.map((row) => {
      const top = topResult(row.results);

      return {
        videoId: row._id.toString(),
        farmerName: row.farmerName,
        latitude: row.latitude,
        longitude: row.longitude,
        status: row.status,
        createdAt: row.createdAt,
        findingsCount: row.results.length,
        topCondition: top?.condition ?? null,
      };
    });

    const recentVideos: AdminRecentVideo[] = recentRows.map((row) => {
      const top = topResult(row.results);

      return {
        videoId: row._id.toString(),
        farmerName: row.farmerName,
        originalFileName: row.originalFileName,
        status: row.status,
        createdAt: row.createdAt,
        findingsCount: row.results.length,
        topCondition: top?.condition ?? null,
        hasLocation: hasCoordinates(row),
      };
    });

    return {
      stats,
      topConditions: toOccurrences(conditionRows.slice(0, 8), totalFindings),
      topCrops: toOccurrences(mergeCropRows(cropRows), totalFindings),
      mapPoints,
      recentVideos,
    };
  }

  async getVideos(query: AdminVideoQuery): Promise<AdminVideoListResult> {
    const { page, limit, status, search } = query;
    const skip = (page - 1) * limit;

    const pipeline: PipelineStage[] = [];

    if (status) {
      pipeline.push({ $match: { status } });
    }

    pipeline.push(
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "clerkId",
          as: "farmer",
        },
      },
      {
        $unwind: {
          path: "$farmer",
          preserveNullAndEmptyArrays: true,
        },
      },
    );

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      pipeline.push({
        $match: {
          $or: [
            { originalFileName: regex },
            { "farmer.name": regex },
            { "farmer.email": regex },
          ],
        },
      });
    }

    pipeline.push(
      {
        $lookup: {
          from: "diagnoses",
          localField: "_id",
          foreignField: "videoId",
          as: "diagnosis",
        },
      },
      {
        $unwind: {
          path: "$diagnosis",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $project: {
          userId: 1,
          farmerName: { $ifNull: ["$farmer.name", "Unknown farmer"] },
          farmerEmail: "$farmer.email",
          originalFileName: 1,
          status: 1,
          location: 1,
          thumbnailStorageKey: 1,
          createdAt: 1,
          processedAt: 1,
          diagnosisId: "$diagnosis._id",
          diagnosisName: "$diagnosis.diagnosisName",
          analysisSummary: "$diagnosis.analysis.summary",
          results: { $ifNull: ["$diagnosis.results", []] },
        },
      },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: "count" }],
        },
      },
    );

    const [result] = await VideoModel.aggregate<{
      data: VideoListRow[];
      total: { count: number }[];
    }>(pipeline);

    const rows = result?.data ?? [];
    const total = result?.total?.[0]?.count ?? 0;

    const data: AdminVideoListItem[] = await Promise.all(
      rows.map(async (row) => {
        const top = topResult(row.results);

        return {
          videoId: row._id.toString(),
          userId: row.userId,
          farmer: {
            name: row.farmerName,
            ...(row.farmerEmail ? { email: row.farmerEmail } : {}),
          },
          originalFileName: row.originalFileName,
          status: row.status,
          location: row.location ?? null,
          thumbnailUrl: row.thumbnailStorageKey
            ? await r2Client.createDownloadUrl(row.thumbnailStorageKey)
            : null,
          createdAt: row.createdAt,
          processedAt: row.processedAt ?? null,
          diagnosis: row.diagnosisId
            ? {
                id: row.diagnosisId.toString(),
                ...(row.diagnosisName
                  ? { diagnosisName: row.diagnosisName }
                  : {}),
                findingsCount: row.results.length,
                topCondition: top?.condition ?? null,
                summary: row.analysisSummary ?? null,
              }
            : null,
        };
      }),
    );

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getVideoDetail(videoId: string): Promise<AdminVideoDetail> {
    const objectId = assertObjectId(videoId, "video ID");
    const video = await VideoModel.findById(objectId)
      .lean<LeanVideo>()
      .exec();

    if (!video) {
      throw new Error("Video not found");
    }

    const [diagnosis, farmer] = await Promise.all([
      DiagnosisModel.findOne({ videoId: objectId })
        .lean<Diagnosis>()
        .exec(),
      UserModel.findOne({ clerkId: video.userId })
        .lean<LeanFarmer>()
        .exec(),
    ]);

    const [videoUrl, thumbnailUrl] = await Promise.all([
      r2Client.createDownloadUrl(video.storageKey),
      video.thumbnailStorageKey
        ? r2Client.createDownloadUrl(video.thumbnailStorageKey)
        : Promise.resolve(null),
    ]);

    const results = diagnosis
      ? await Promise.all(
          diagnosis.results.map(async (result) => ({
            ...result,
            evidenceUrl: result.evidenceKey
              ? await r2Client.createDownloadUrl(result.evidenceKey)
              : null,
          })),
        )
      : [];

    return {
      video: {
        videoId: video._id.toString(),
        userId: video.userId,
        originalFileName: video.originalFileName,
        contentType: video.contentType,
        fileSize: video.fileSize,
        status: video.status,
        location: video.location ?? null,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
        processedAt: video.processedAt ?? null,
        videoUrl,
        thumbnailUrl,
      },
      farmer: farmer
        ? {
            name: farmer.name,
            ...(farmer.email ? { email: farmer.email } : {}),
            isActive: farmer.isActive,
            createdAt: farmer.createdAt,
          }
        : null,
      diagnosis: diagnosis
        ? {
            id: diagnosis._id.toString(),
            ...(diagnosis.diagnosisName
              ? { diagnosisName: diagnosis.diagnosisName }
              : {}),
            isSaved: diagnosis.isSaved ?? false,
            results,
            analysis: diagnosis.analysis,
            createdAt: diagnosis.createdAt,
            updatedAt: diagnosis.updatedAt,
          }
        : null,
    };
  }

  async getFarmers(query: AdminFarmerQuery): Promise<AdminFarmerListResult> {
    const { page, limit, search } = query;
    const skip = (page - 1) * limit;

    const match: Record<string, unknown> = { role: "user" };

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      match.$or = [{ name: regex }, { email: regex }];
    }

    const pipeline: PipelineStage[] = [
      { $match: match },
      {
        $lookup: {
          from: "videos",
          localField: "clerkId",
          foreignField: "userId",
          as: "videos",
        },
      },
      {
        $addFields: {
          videoCount: { $size: "$videos" },
          completedCount: {
            $size: {
              $filter: {
                input: "$videos",
                as: "video",
                cond: { $eq: ["$$video.status", "completed"] },
              },
            },
          },
          lastVideoAt: { $max: "$videos.createdAt" },
        },
      },
      { $project: { videos: 0 } },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: "count" }],
        },
      },
    ];

    const [result] = await UserModel.aggregate<{
      data: FarmerRow[];
      total: { count: number }[];
    }>(pipeline);

    const rows = result?.data ?? [];
    const total = result?.total?.[0]?.count ?? 0;

    return {
      data: rows.map((row) => ({
        id: row._id.toString(),
        clerkId: row.clerkId,
        name: row.name,
        ...(row.email ? { email: row.email } : {}),
        isActive: row.isActive,
        createdAt: row.createdAt,
        lastLoginAt: row.lastLoginAt ?? null,
        videoCount: row.videoCount,
        completedCount: row.completedCount,
        lastVideoAt: row.lastVideoAt ?? null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async removeEvidence(
    diagnosisId: string,
    trackId: number,
    adminUserId: string,
  ): Promise<EvidenceMutationResult> {
    return this.applyEvidenceCorrection({
      diagnosisId,
      trackId,
      adminUserId,
      action: "removed",
    });
  }

  async correctEvidence(
    diagnosisId: string,
    trackId: number,
    adminUserId: string,
    corrected: { crop?: string | undefined; condition?: string | undefined },
  ): Promise<EvidenceMutationResult> {
    return this.applyEvidenceCorrection({
      diagnosisId,
      trackId,
      adminUserId,
      action: "corrected",
      corrected,
    });
  }

  async reanalyzeDiagnosis(
    diagnosisId: string,
  ): Promise<ReanalysisResult> {
    const diagnosisObjectId = assertObjectId(diagnosisId, "diagnosis ID");
    const diagnosis = await DiagnosisModel.findById(diagnosisObjectId)
      .lean<Diagnosis>()
      .exec();

    if (!diagnosis) {
      throw new Error("Diagnosis not found");
    }

    const video = await VideoModel.findById(diagnosis.videoId)
      .lean<LeanVideo>()
      .exec();

    if (!video) {
      throw new Error("Video not found");
    }

    const analysis = await this.regenerateAnalysis(video, diagnosis.results);

    return {
      diagnosisId: diagnosis._id.toString(),
      videoId: video._id.toString(),
      analysis,
    };
  }

  private async applyEvidenceCorrection(input: {
    diagnosisId: string;
    trackId: number;
    adminUserId: string;
    action: "removed" | "corrected";
    corrected?: { crop?: string | undefined; condition?: string | undefined };
  }): Promise<EvidenceMutationResult> {
    const diagnosisObjectId = assertObjectId(
      input.diagnosisId,
      "diagnosis ID",
    );
    const diagnosis = await DiagnosisModel.findById(diagnosisObjectId)
      .lean<Diagnosis>()
      .exec();

    if (!diagnosis) {
      throw new Error("Diagnosis not found");
    }

    const original = diagnosis.results.find(
      (result) => result.trackId === input.trackId,
    );

    if (!original) {
      throw new Error("Evidence not found on this diagnosis");
    }

    const crop = input.corrected?.crop?.trim();
    const condition = input.corrected?.condition?.trim();

    if (input.action === "corrected" && !crop && !condition) {
      throw new Error("Provide a corrected crop or condition");
    }

    const video = await VideoModel.findById(diagnosis.videoId)
      .lean<LeanVideo>()
      .exec();

    if (!video) {
      throw new Error("Video not found");
    }

    const archived = await this.archiveEvidence({
      videoId: video._id,
      diagnosisId: diagnosis._id,
      farmerUserId: video.userId,
      adminUserId: input.adminUserId,
      action: input.action,
      original,
      corrected:
        input.action === "corrected"
          ? {
              ...(crop ? { crop } : {}),
              ...(condition ? { condition } : {}),
            }
          : null,
    });

    const updatedResults =
      input.action === "removed"
        ? diagnosis.results.filter(
            (result) => result.trackId !== input.trackId,
          )
        : diagnosis.results.map((result) =>
            result.trackId === input.trackId
              ? {
                  ...result,
                  ...(crop ? { crop } : {}),
                  ...(condition ? { condition } : {}),
                }
              : result,
          );

    await DiagnosisModel.findByIdAndUpdate(
      diagnosisObjectId,
      { $set: { results: updatedResults } },
      { new: true, runValidators: true },
    ).exec();

    const analysis = await this.regenerateAnalysis(video, updatedResults);

    return {
      diagnosisId: diagnosis._id.toString(),
      videoId: video._id.toString(),
      action: input.action,
      analysis,
      archivedEvidenceKey: archived.archivedEvidenceKey,
      archivedEvidenceCopied: archived.archivedEvidenceCopied,
    };
  }

  private async archiveEvidence(input: {
    videoId: Types.ObjectId;
    diagnosisId: Types.ObjectId;
    farmerUserId: string;
    adminUserId: string;
    action: "removed" | "corrected";
    original: DiagnosisResult;
    corrected: { crop?: string | undefined; condition?: string | undefined } | null;
  }) {
    const originalEvidenceKey = input.original.evidenceKey?.trim() ?? "";
    const fallbackKey = originalEvidenceKey || "unavailable";
    const archivedEvidenceKey = `evidence-corrections/${input.videoId.toString()}/${input.original.trackId}-${Date.now()}.jpg`;

    let archivedEvidenceCopied = false;

    if (originalEvidenceKey) {
      try {
        await r2Client.copyObject(
          originalEvidenceKey,
          archivedEvidenceKey,
        );
        archivedEvidenceCopied = true;
      } catch (error) {
        // Never block a correction because the archive copy failed; the
        // metadata still records what the model produced.
        console.error("Failed to archive misclassified evidence:", error);
      }
    }

    return evidenceCorrectionRepository.create({
      videoId: input.videoId,
      diagnosisId: input.diagnosisId,
      farmerUserId: input.farmerUserId,
      adminUserId: input.adminUserId,
      action: input.action,
      original: input.original,
      corrected: input.corrected,
      originalEvidenceKey: fallbackKey,
      archivedEvidenceKey: archivedEvidenceCopied
        ? archivedEvidenceKey
        : fallbackKey,
      archivedEvidenceCopied,
    });
  }

  /**
   * Regenerate the written analysis from the evidence that remains in the
   * diagnosis. This is intentionally not a YOLO re-run: the correction already
   * tells us which evidence is wrong, and re-running detection could produce
   * the same false positive again.
   */
  private async regenerateAnalysis(
    video: Pick<LeanVideo, "_id" | "location">,
    results: DiagnosisResult[],
  ): Promise<GroqAnalysis | null> {
    const actionReferences = await actionRefService.findAll().catch(
      (error: unknown) => {
        console.log("Action reference lookup failed during re-analysis:", error);
        return [];
      },
    );

    let analysis: GroqAnalysis | null = null;

    if (results.length > 0) {
      const weather = await weatherService
        .getCurrentWeather(
          video.location
            ? {
                latitude: video.location.latitude,
                longitude: video.location.longitude,
              }
            : {},
        )
        .catch((error: unknown) => {
          console.log("Weather lookup failed during re-analysis:", error);
          return null;
        });

      try {
        analysis = await groqClient.getGroqChatCompletion(
          results.map(toGroqDetection),
          weather,
          actionReferences,
        );

        if (analysis) {
          analysis = attachActionReferences(analysis, actionReferences);
        }
      } catch (error) {
        // The evidence change is already saved; leave the written analysis
        // empty so the admin can retry regeneration without losing the fix.
        console.error("Groq re-analysis failed:", error);
        analysis = null;
      }
    }

    await DiagnosisModel.updateOne(
      { videoId: video._id },
      { $set: { analysis } },
    ).exec();

    return analysis;
  }

  private async countFarmers(
    videoMatch: Record<string, unknown>,
  ): Promise<number> {
    const [result] = await VideoModel.aggregate<{ count: number }>([
      { $match: videoMatch },
      { $group: { _id: "$userId" } },
      { $count: "count" },
    ]);

    return result?.count ?? 0;
  }

  private async countLocatedVideos(
    videoMatch: Record<string, unknown>,
  ): Promise<number> {
    const [result] = await VideoModel.aggregate<{ count: number }>([
      {
        $match: {
          ...videoMatch,
          "location.latitude": { $type: "number" },
          "location.longitude": { $type: "number" },
        },
      },
      { $count: "count" },
    ]);

    return result?.count ?? 0;
  }

  private async getDiagnosisRows(
    since: Date | null,
  ): Promise<{
    total: number;
    conditions: FindingCountRow[];
    crops: FindingCountRow[];
  }> {
    const pipeline: PipelineStage[] = [];

    if (since) {
      pipeline.push(
        {
          $lookup: {
            from: "videos",
            localField: "videoId",
            foreignField: "_id",
            as: "video",
          },
        },
        { $unwind: "$video" },
        { $match: { "video.createdAt": { $gte: since } } },
      );
    }

    pipeline.push({
      $facet: {
        total: [{ $count: "count" }],
        conditions: [
          { $unwind: "$results" },
          { $group: { _id: "$results.condition", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        crops: [
          { $unwind: "$results" },
          { $group: { _id: "$results.crop", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
      },
    });

    const [result] = await DiagnosisModel.aggregate<DiagnosisFacetRows>(
      pipeline,
    );

    return {
      total: result?.total?.[0]?.count ?? 0,
      conditions: result?.conditions ?? [],
      crops: result?.crops ?? [],
    };
  }

  private async getMapRows(since: Date | null): Promise<MapRow[]> {
    return VideoModel.aggregate<MapRow>([
      {
        $match: {
          ...(since ? { createdAt: { $gte: since } } : {}),
          "location.latitude": { $type: "number" },
          "location.longitude": { $type: "number" },
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: 500 },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "clerkId",
          as: "farmer",
        },
      },
      {
        $unwind: {
          path: "$farmer",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "diagnoses",
          localField: "_id",
          foreignField: "videoId",
          as: "diagnosis",
        },
      },
      {
        $unwind: {
          path: "$diagnosis",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          farmerName: { $ifNull: ["$farmer.name", "Unknown farmer"] },
          latitude: "$location.latitude",
          longitude: "$location.longitude",
          status: 1,
          createdAt: 1,
          results: { $ifNull: ["$diagnosis.results", []] },
        },
      },
    ]);
  }

  private async getRecentRows(since: Date | null): Promise<VideoListRow[]> {
    return VideoModel.aggregate<VideoListRow>([
      ...(since ? [{ $match: { createdAt: { $gte: since } } }] : []),
      { $sort: { createdAt: -1 } },
      { $limit: 8 },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "clerkId",
          as: "farmer",
        },
      },
      {
        $unwind: {
          path: "$farmer",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "diagnoses",
          localField: "_id",
          foreignField: "videoId",
          as: "diagnosis",
        },
      },
      {
        $unwind: {
          path: "$diagnosis",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          userId: 1,
          farmerName: { $ifNull: ["$farmer.name", "Unknown farmer"] },
          originalFileName: 1,
          status: 1,
          location: 1,
          createdAt: 1,
          results: { $ifNull: ["$diagnosis.results", []] },
        },
      },
    ]);
  }
}

export const adminService = new AdminService();
