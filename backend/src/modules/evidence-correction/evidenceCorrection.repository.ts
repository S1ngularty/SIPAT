import { EvidenceCorrectionModel } from "./evidenceCorrection.model.js";
import type {
  CreateEvidenceCorrection,
  EvidenceCorrection,
} from "./evidenceCorrection.types.js";

export class EvidenceCorrectionRepository {
  async create(
    input: CreateEvidenceCorrection,
  ): Promise<EvidenceCorrection> {
    const correction = await EvidenceCorrectionModel.create(input);
    return correction.toObject();
  }

  async findByDiagnosisId(
    diagnosisId: string,
  ): Promise<EvidenceCorrection[]> {
    return EvidenceCorrectionModel.find({ diagnosisId })
      .sort({ createdAt: -1 })
      .lean<EvidenceCorrection[]>()
      .exec();
  }
}

export const evidenceCorrectionRepository =
  new EvidenceCorrectionRepository();
