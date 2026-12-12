import { Router } from "express";

import { AuthMiddleware } from "../../middleware/auth.middleware.js";
import { notificationController } from "./index.js";

const router = Router();

router.use(AuthMiddleware.requireSession);

// Feed for the signed-in user, optionally filtered by type.
router.get("/", notificationController.list);
router.get("/unread-count", notificationController.unreadCount);
router.patch("/read-all", notificationController.markAllRead);
router.patch("/:notificationId/read", notificationController.markRead);

export default router;
