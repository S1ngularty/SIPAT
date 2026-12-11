import type { Types } from "mongoose";
import type {
  DiagnosisResult,
  GroqAnalysis,
} from "../diagnosis/diagnosis.types.js";
import type { VideoLocation, VideoStatus } from "../video/video.types.js";

export type AdminDashboardRange = "24h" | "3d" | "7d" | "30d" | "all";

export interface AdminFindingOccurrence {
  label: string;
  count: number;
  percentage: number;
}

export interface AdminDashboardStats {
  totalVideos: number;
  completedVideos: number;
  queuedVideos: number;
  processingVideos: number;
  failedVideos: number;
  totalFarmers: number;
  totalDiagnoses: number;
  totalFindings: number;
  locatedVideos: number;
  unlocatedVideos: number;
  locationCoveragePct: number;
  completedPct: number;
}

export interface AdminMapPoint {
  videoId: string;
  farmerName: string;
  latitude: number;
  longitude: number;
  status: VideoStatus;
  createdAt: Date;
  findingsCount: number;
  topCondition: string | null;
}

export interface AdminRecentVideo {
  videoId: string;
  farmerName: string;
  originalFileName: string;
  status: VideoStatus;
  createdAt: Date;
  findingsCount: number;
  topCondition: string | null;
  hasLocation: boolean;
}

export interface AdminDashboard {
  stats: AdminDashboardStats;
  topConditions: AdminFindingOccurrence[];
  topCrops: AdminFindingOccurrence[];
  mapPoints: AdminMapPoint[];
  recentVideos: AdminRecentVideo[];
}

export interface AdminVideoDiagnosisSummary {
  id: string;
  diagnosisName?: string;
  findingsCount: number;
  topCondition: string | null;
  summary: string | null;
}

export interface AdminVideoListItem {
  videoId: string;
  userId: string;
  farmer: {
    name: string;
    email?: string;
  };
  originalFileName: string;
  status: VideoStatus;
  location: VideoLocation | null;
  thumbnailUrl: string | null;
  createdAt: Date;
  processedAt: Date | null;
  diagnosis: AdminVideoDiagnosisSummary | null;
}

export interface AdminVideoListResult {
  data: AdminVideoListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminDiagnosisResultWithUrl extends DiagnosisResult {
  evidenceUrl: string | null;
}

export interface AdminVideoDetail {
  video: {
    videoId: string;
    userId: string;
    originalFileName: string;
    contentType: string;
    fileSize: number;
    status: VideoStatus;
    location: VideoLocation | null;
    createdAt: Date;
    updatedAt: Date;
    processedAt: Date | null;
    videoUrl: string;
    thumbnailUrl: string | null;
  };
  farmer: {
    name: string;
    email?: string;
    isActive: boolean;
    createdAt?: Date;
  } | null;
  diagnosis: {
    id: string;
    diagnosisName?: string;
    isSaved: boolean;
    results: AdminDiagnosisResultWithUrl[];
    analysis: GroqAnalysis | null;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}

export interface AdminFarmerListItem {
  id: string;
  clerkId: string;
  name: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date | null;
  videoCount: number;
  completedCount: number;
  lastVideoAt: Date | null;
}

export interface AdminFarmerListResult {
  data: AdminFarmerListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EvidenceMutationResult {
  diagnosisId: string;
  videoId: string;
  action: "removed" | "corrected";
  analysis: GroqAnalysis | null;
  archivedEvidenceKey: string;
  archivedEvidenceCopied: boolean;
}

export interface ReanalysisResult {
  diagnosisId: string;
  videoId: string;
  analysis: GroqAnalysis | null;
}

export interface AdminVideoQuery {
  page: number;
  limit: number;
  status?: VideoStatus | undefined;
  search?: string | undefined;
}

export interface AdminFarmerQuery {
  page: number;
  limit: number;
  search?: string | undefined;
}

/** Internal lean shapes used by the service. */
export interface LeanVideo {
  _id: Types.ObjectId;
  userId: string;
  storageKey: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  status: VideoStatus;
  location?: VideoLocation | null;
  thumbnailStorageKey?: string | null;
  processedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeanFarmer {
  _id: Types.ObjectId;
  clerkId: string;
  name: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date | null;
}
