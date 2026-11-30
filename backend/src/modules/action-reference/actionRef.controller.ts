
import type { NextFunction, Request, Response } from "express";
import type { ActionRefService } from "./actionRef.service.js";
import type { ApiResponse } from "../../core/types/api.type.js";
import { wrapResponse } from "../../core/utils/response.util.js";
import {
  createActionReferenceSchema,
  updateActionReferenceSchema,
} from "./actionRef.validation.js";
import type { CreateActionReference } from "./actionRef.types.js";

export class ActionRefController {
  constructor(
    private readonly actionRefService: ActionRefService,
  ) {}

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = createActionReferenceSchema.safeParse(req.body);

      if (!parsed.success) {
        wrapResponse("Invalid action reference payload", 400, res, null, {
          errors: parsed.error.flatten(),
        });
        return;
      }

      const actionReference = await this.actionRefService.create(
        parsed.data,
      );

      const response: ApiResponse<typeof actionReference> = {
        message: "Action reference created successfully",
        success: true,
        result: actionReference,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Idempotent bulk import used by admin UI / seeding flows.
   * Accepts either a bare array or { actionReferences: [...] }.
   */
  bulkUpsert = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const body = req.body as
        | unknown[]
        | { actionReferences?: unknown[]; data?: unknown[] };

      const items = Array.isArray(body)
        ? body
        : (body?.actionReferences ?? body?.data ?? []);

      if (!Array.isArray(items) || items.length === 0) {
        wrapResponse("No action references supplied", 400, res, null);
        return;
      }

      const parsedItems: CreateActionReference[] = [];
      const errors: { index: number; errors: unknown }[] = [];

      items.forEach((item, index) => {
        const parsed = createActionReferenceSchema.safeParse(item);

        if (parsed.success) {
          parsedItems.push(parsed.data);
        } else {
          errors.push({
            index,
            errors: parsed.error.flatten(),
          });
        }
      });

      if (parsedItems.length === 0) {
        wrapResponse("No valid action references supplied", 400, res, null, {
          invalid: errors.length,
          errors,
        });
        return;
      }

      const result = await this.actionRefService.upsertMany(parsedItems);

      wrapResponse(
        "Action references imported successfully",
        errors.length > 0 ? 207 : 200,
        res,
        result,
        {
          invalid: errors.length,
          errors,
        },
      );
    } catch (error) {
      console.log("Action reference bulk import error:", error);
      next(error);
    }
  };

  getList = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const actionReferences = await this.actionRefService.findAll();

      const response: ApiResponse<typeof actionReferences> = {
        message: "Action references retrieved successfully",
        success: true,
        result: actionReferences,
      };

      res.status(200).json(response);
    } catch (error) {
      console.log("Action reference list error:", error);
      next(error);
    }
  };

  getByActionRef = async (
    req: Request<{ actionRef: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const actionReference =
        await this.actionRefService.findByActionRef(req.params.actionRef);

      if (!actionReference) {
        wrapResponse("Action reference not found", 404, res, null);
        return;
      }

      const response: ApiResponse<typeof actionReference> = {
        message: "Action reference retrieved successfully",
        success: true,
        result: actionReference,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: Request<{ actionRef: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = updateActionReferenceSchema.safeParse(req.body);

      if (!parsed.success) {
        wrapResponse("Invalid action reference payload", 400, res, null, {
          errors: parsed.error.flatten(),
        });
        return;
      }

      const actionReference = await this.actionRefService.update({
        ...parsed.data,
        actionRef: req.params.actionRef,
      });

      if (!actionReference) {
        wrapResponse("Action reference not found", 404, res, null);
        return;
      }

      const response: ApiResponse<typeof actionReference> = {
        message: "Action reference updated successfully",
        success: true,
        result: actionReference,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  delete = async (
    req: Request<{ actionRef: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const actionReference = await this.actionRefService.delete({
        actionRef: req.params.actionRef,
      });

      if (!actionReference) {
        wrapResponse("Action reference not found", 404, res, null);
        return;
      }

      const response: ApiResponse<null> = {
        message: "Action reference deleted successfully",
        success: true,
        result: null,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
