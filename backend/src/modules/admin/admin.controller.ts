import type { NextFunction, Request, Response } from "express";

import type { ApiResponse } from "../../core/types/api.type.js";
import { wrapResponse } from "../../core/utils/response.util.js";
import type { AdminService } from "./admin.service.js";
import type {
  AdminDashboard,
  AdminFarmerListResult,
  AdminVideoDetail,
  AdminVideoListResult,
  EvidenceMutationResult,
  ReanalysisResult,
} from "./admin.types.js";
import {
  adminDashboardQuerySchema,
  adminFarmerQuerySchema,
  adminVideoQuerySchema,
  correctEvidenceSchema,
} from "./admin.validation.js";

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  getDashboard = async (
    req: Request,
    res: Response<ApiResponse<AdminDashboard>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = adminDashboardQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as unknown as AdminDashboard,
        );
        return;
      }

      const dashboard = await this.adminService.getDashboard(parsed.data.range);
      wrapResponse("Dashboard retrieved successfully", 200, res, dashboard);
    } catch (error) {
      next(error);
    }
  };

  getVideos = async (
    req: Request,
    res: Response<ApiResponse<AdminVideoListResult>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = adminVideoQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as unknown as AdminVideoListResult,
        );
        return;
      }

      const videos = await this.adminService.getVideos(parsed.data);
      wrapResponse("Videos retrieved successfully", 200, res, videos);
    } catch (error) {
      next(error);
    }
  };

  getVideo = async (
    req: Request<{ videoId: string }>,
    res: Response<ApiResponse<AdminVideoDetail>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const video = await this.adminService.getVideoDetail(req.params.videoId);
      wrapResponse("Video retrieved successfully", 200, res, video);
    } catch (error) {
      next(error);
    }
  };

  getFarmers = async (
    req: Request,
    res: Response<ApiResponse<AdminFarmerListResult>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = adminFarmerQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as unknown as AdminFarmerListResult,
        );
        return;
      }

      const farmers = await this.adminService.getFarmers(parsed.data);
      wrapResponse("Farmers retrieved successfully", 200, res, farmers);
    } catch (error) {
      next(error);
    }
  };

  removeEvidence = async (
    req: Request<{ diagnosisId: string; trackId: string }>,
    res: Response<ApiResponse<EvidenceMutationResult>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const trackId = Number(req.params.trackId);
      const adminUserId = req.auth?.userId;

      if (!adminUserId) {
        wrapResponse("User not authenticated", 401, res, null as never);
        return;
      }

      if (!Number.isInteger(trackId)) {
        wrapResponse("Invalid track ID", 400, res, null as never);
        return;
      }

      const result = await this.adminService.removeEvidence(
        req.params.diagnosisId,
        trackId,
        adminUserId,
      );

      wrapResponse("Evidence removed and analysis regenerated", 200, res, result);
    } catch (error) {
      next(error);
    }
  };

  correctEvidence = async (
    req: Request<{ diagnosisId: string; trackId: string }>,
    res: Response<ApiResponse<EvidenceMutationResult>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const trackId = Number(req.params.trackId);
      const adminUserId = req.auth?.userId;

      if (!adminUserId) {
        wrapResponse("User not authenticated", 401, res, null as never);
        return;
      }

      if (!Number.isInteger(trackId)) {
        wrapResponse("Invalid track ID", 400, res, null as never);
        return;
      }

      const parsed = correctEvidenceSchema.safeParse(req.body);

      if (!parsed.success) {
        wrapResponse(
          parsed.error.issues.map((issue) => issue.message).join(", "),
          400,
          res,
          null as never,
        );
        return;
      }

      const result = await this.adminService.correctEvidence(
        req.params.diagnosisId,
        trackId,
        adminUserId,
        parsed.data,
      );

      wrapResponse(
        "Evidence corrected and analysis regenerated",
        200,
        res,
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  reanalyze = async (
    req: Request<{ diagnosisId: string }>,
    res: Response<ApiResponse<ReanalysisResult>>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.adminService.reanalyzeDiagnosis(
        req.params.diagnosisId,
      );

      wrapResponse("Analysis regenerated", 200, res, result);
    } catch (error) {
      next(error);
    }
  };
}
