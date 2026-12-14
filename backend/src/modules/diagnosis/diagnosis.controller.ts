import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import type { DiagnosisService } from "./diagnosis.service.js";
import type {
  ApiResponse,
  PaginationQuery,
} from "../../core/types/api.type.js";
import { wrapResponse } from "../../core/utils/response.util.js";
import type { DiagnosisResult, GroqAnalysis } from "./diagnosis.types.js";
import { meta } from "zod/v4/core";

export class DiagnosisController {
  constructor(private readonly diagnosisService: DiagnosisService) {}

  create = async (
    req: Request<
      {},
      {},
      {
        videoId: string;
        results: DiagnosisResult[];
        analysis: GroqAnalysis | null;
      }
    >,
    res: Response,
  ): Promise<void> => {
    try {
      const { videoId, results, analysis } = req.body;

      const diagnosis = await this.diagnosisService.createDiagnosis({
        videoId: videoId,
        results,
        analysis,
      });

      const response: ApiResponse<typeof diagnosis> = {
        message: "Diagnosis created successfully",
        success: true,
        result: diagnosis,
      };

      res.status(201).json(response);
    } catch (error) {
      console.log("[diagnosis]", error);
      res.status(500).json("Failed to create the diagnosis");
    }
  };

  getDiagnosisList = async (
    req: Request<{}, {}, {}, { page: number; limit: number }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { userId } = req.auth;
      const { page, limit } = req.query;

      if (!userId) throw new Error("missing userId");

      const { data, meta } = await this.diagnosisService.getDiagnosisList(
        userId,
        Number(page) || 1,
        Number(limit) || 5,
      );

      wrapResponse("OK", 200, res, data, {
        page: meta.page,
        limit: meta.limit,
        total: meta.totalPages,
      });
    } catch (error) {
      console.log("Diagnosis List erorr:", error);

      next(error);
    }
  };

  getByVideoId = async (
    req: Request<{ videoId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { videoId } = req.params;

      if (!videoId || !Types.ObjectId.isValid(videoId)) {
        res.status(404).json({
          message: "Diagnosis not found",
          success: false,
          result: null,
        });
        return;
      }

      const diagnosis =
        await this.diagnosisService.getDiagnosisByVideoId(videoId);

      const response: ApiResponse<typeof diagnosis> = {
        message: "Diagnosis retrieved successfully",
        success: true,
        result: diagnosis,
      };

      res.status(200).json(response);
    } catch (error) {
      if (error instanceof Error && error.message === "Diagnosis not found") {
        res.status(404).json({
          message: "Diagnosis not found",
          success: false,
          result: null,
        });
        return;
      }

      next(error);
    }
  };

  getById = async (
    req: Request<{ diagnosisId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { diagnosisId } = req.params;

      if (!diagnosisId || !Types.ObjectId.isValid(diagnosisId)) {
        res.status(404).json({
          message: "Diagnosis not found",
          success: false,
          result: null,
        });
        return;
      }

      const diagnosis =
        await this.diagnosisService.getDiagnosisById(diagnosisId);

      const response: ApiResponse<typeof diagnosis> = {
        message: "Diagnosis retrieved successfully",
        success: true,
        result: diagnosis,
      };

      res.status(200).json(response);
    } catch (error) {
      if (error instanceof Error && error.message === "Diagnosis not found") {
        res.status(404).json({
          message: "Diagnosis not found",
          success: false,
          result: null,
        });
        return;
      }

      next(error);
    }
  };

  updateResults = async (
    req: Request<{ videoId: string }>,
    res: Response,
  ): Promise<void> => {
    const { videoId } = req.params;
    const { results } = req.body;

    if (!videoId) throw new Error("video is required");

    const diagnosis = await this.diagnosisService.updateDiagnosisResults(
      videoId,
      results,
    );

    const response: ApiResponse<typeof diagnosis> = {
      message: "Diagnosis updated successfully",
      success: true,
      result: diagnosis,
    };

    res.status(200).json(response);
  };

  saveDiagnosis = async (
    req: Request<{ diagnosisId: string }, {}, { saved?: boolean }>,
    res: Response<ApiResponse<{ diagnosisId: string; saved: boolean }>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { diagnosisId } = req.params;
      const { saved } = req.body;

      if (!diagnosisId || typeof saved !== "boolean") {
        throw new Error("diagnosisId and a boolean saved value are required");
      }

      const result = await this.diagnosisService.saveDiagnosis(
        diagnosisId,
        saved,
      );

      return wrapResponse("OK", 200, res, result);
    } catch (error) {
      console.log("diagnosis saving Error:", error);
      next(error);
    }
  };

  renameDiagnosis = async (
    req: Request<{ diagnosisId: string }, {}, { diagnosisName: string }>,
    res: Response<
      ApiResponse<{ diagnosisName: string; diagnosisId: Types.ObjectId }>
    >,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { diagnosisId } = req.params;
      const { diagnosisName } = req.body;

      const result = await this.diagnosisService.renameDiagnosis(
        diagnosisName,
        diagnosisId,
      );

      return wrapResponse("renamed succesfully", 200, res, result);
    } catch (error) {
      console.log("diagnosis renaming Error:", error);
      next(error);
    }
  };

  deleteByVideoId = async (
    req: Request<{ videoId: string }>,
    res: Response,
  ): Promise<void> => {
    const { videoId } = req.params;

    if (!videoId) throw new Error("video is required");

    await this.diagnosisService.deleteDiagnosisByVideoId(videoId);

    const response: ApiResponse<null> = {
      message: "Diagnosis deleted successfully",
      success: true,
      result: null,
    };

    res.status(200).json(response);
  };
}
