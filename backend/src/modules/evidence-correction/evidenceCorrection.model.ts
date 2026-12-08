import { Schema, model } from "mongoose";
import type { HydratedDocument } from "mongoose";
import type {
  EvidenceCorrection,
  EvidenceCorrectionCorrectedFields,
} from "./evidenceCorrection.types.js";

const diagnosisResultSchema = new Schema(
  {
    trackId: { type: Number, required: true },
    crop: { type: String, required: true, trim: true },
    condition: { type: String, required: true, trim: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    duration: { type: Number, required: true, min: 0 },
    observations: { type: Number, required: true, min: 0 },
    evidenceKey: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const correctedFieldsSchema = new Schema<EvidenceCorrectionCorrectedFields>(
  {
    crop: { type: String, trim: true },
    condition: { type: String, trim: true },
  },
  { _id: false },
);

const evidenceCorrectionSchema = new Schema<EvidenceCorrection>(
  {
    videoId: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    diagnosisId: {
      type: Schema.Types.ObjectId,
      ref: "Diagnosis",
      required: true,
      index: true,
    },
    farmerUserId: {
      type: String,
      required: true,
      index: true,
    },
    adminUserId: {
      type: String,
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ["removed", "corrected"],
      required: true,
    },
    original: {
      type: diagnosisResultSchema,
      required: true,
    },
    corrected: {
      type: correctedFieldsSchema,
      default: null,
    },
    originalEvidenceKey: {
      type: String,
      required: true,
      trim: true,
    },
    archivedEvidenceKey: {
      type: String,
      required: true,
      trim: true,
    },
    archivedEvidenceCopied: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "evidence_corrections",
  },
);

export type EvidenceCorrectionDocument = HydratedDocument<EvidenceCorrection>;

export const EvidenceCorrectionModel = model<EvidenceCorrection>(
  "EvidenceCorrection",
  evidenceCorrectionSchema,
);
