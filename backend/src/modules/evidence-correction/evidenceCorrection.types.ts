import type { Types } from "mongoose";
import type { DiagnosisResult } from "../diagnosis/diagnosis.types.js";

export type EvidenceCorrectionAction = "removed" | "corrected";

export interface EvidenceCorrectionCorrectedFields {
  crop?: string | undefined;
  condition?: string | undefined;
}

/**
 * A permanent record of an evidence crop the city admin marked as wrong.
 *
 * The original result is snapshotted so a later model-training job can pair the
 * crop image (archived in object storage) with the label the AI produced and
 * the correction the admin made.
 */
export interface EvidenceCorrection {
  _id: Types.ObjectId;
  videoId: Types.ObjectId;
  diagnosisId: Types.ObjectId;

  /** Clerk ID of the farmer who owns the video. */
  farmerUserId: string;

  /** Clerk ID of the city admin who made the correction. */
  adminUserId: string;

  action: EvidenceCorrectionAction;

  original: DiagnosisResult;
  corrected: EvidenceCorrectionCorrectedFields | null;

  originalEvidenceKey: string;

  /**
   * Copy of the evidence crop under `evidence-corrections/…`, or the original
   * key when the copy failed. Kept even after the source video is deleted.
   */
  archivedEvidenceKey: string;
  archivedEvidenceCopied: boolean;

  createdAt: Date;
}

export interface CreateEvidenceCorrection {
  videoId: Types.ObjectId;
  diagnosisId: Types.ObjectId;
  farmerUserId: string;
  adminUserId: string;
  action: EvidenceCorrectionAction;
  original: DiagnosisResult;
  corrected?: EvidenceCorrectionCorrectedFields | null;
  originalEvidenceKey: string;
  archivedEvidenceKey: string;
  archivedEvidenceCopied: boolean;
}
