import { Router } from "express";

import { AuthMiddleware } from "../../middleware/auth.middleware.js";
import { adminController } from "./index.js";

const router = Router();

router.use(AuthMiddleware.requireSession);
router.use(AuthMiddleware.requireRole(["admin", "city_admin"]));

router.get("/dashboard", adminController.getDashboard);
router.get("/videos", adminController.getVideos);
router.get("/videos/:videoId", adminController.getVideo);
router.get("/farmers", adminController.getFarmers);

router.delete(
  "/diagnoses/:diagnosisId/evidence/:trackId",
  adminController.removeEvidence,
);
router.patch(
  "/diagnoses/:diagnosisId/evidence/:trackId",
  adminController.correctEvidence,
);
router.post(
  "/diagnoses/:diagnosisId/reanalyze",
  adminController.reanalyze,
);

export default router;
