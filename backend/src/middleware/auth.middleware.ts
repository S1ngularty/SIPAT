import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";
import {
  SYSTEM_ROLES,
  type ROLE_TYPES,
} from "../core/constants/roles.constant.js";
import { UserService } from "../modules/user/user.service.js";

export class AuthMiddleware {
  static requireSession(req: Request, res: Response, next: NextFunction) {
    const auth = getAuth(req);

    // Checks if a token was parsed and a session is validly active
    if (!auth || !auth.userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "No active session or valid authentication token found.",
      });
    }

    req.auth = auth;
    // Continue to the route handler if authenticated
    next();
  }

  /**
   * Allow one role or a list of roles. Existing callers can keep passing a
   * single role string; admin-only areas can allow both `admin` and
   * `city_admin` without duplicating the middleware.
   */
  static requireRole(allowedRole: ROLE_TYPES | readonly ROLE_TYPES[]) {
    const allowedRoles = Array.isArray(allowedRole)
      ? allowedRole
      : [allowedRole];

    return async (req: Request, res: Response, next: NextFunction) => {
      // `requireSession` replaces Clerk's branded `req.auth` function with the
      // resolved auth object so controllers can read `req.auth.userId`. When
      // this middleware is used on its own, `req.auth` is still Clerk's
      // function and must be resolved with `getAuth`.
      const auth =
        typeof req.auth === "function" ? getAuth(req) : req.auth;

      if (!auth || !auth.userId) {
        return res.status(401).json({
          error: "Unauthorized",
          message: "No active session or valid authentication token found.",
        });
      }

      try {
        const user = await UserService.getUserByClerkId(auth.userId);
        if (
          !user ||
          !allowedRoles.includes(user.role as ROLE_TYPES)
        ) {
          return res.status(403).json({
            error: "Forbidden",
            message:
              "You do not have the required permissions to access this resource.",
          });
        }

        next();
      } catch (error) {
        console.error("Role Checking Error:", error);
        return next(error);
      }
    };
  }
}
