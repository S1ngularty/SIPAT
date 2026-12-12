import { Router } from "express";

import { AuthMiddleware } from "../../middleware/auth.middleware.js";
import { announcementController } from "./index.js";

const router = Router();

// City-wide communication is managed by city admins only.
router.use(AuthMiddleware.requireSession);
router.use(AuthMiddleware.requireRole(["admin", "city_admin"]));

router.route("/").get(announcementController.list).post(announcementController.create);

router.post(
  "/:announcementId/publish",
  announcementController.publish,
);

router
  .route("/:announcementId")
  .get(announcementController.getById)
  .patch(announcementController.update)
  .delete(announcementController.remove);

export default router;
