import videoRoutes from "../modules/video/video.route.js";
import userRoutes, { signupRoutes } from "../modules/user/user.route.js";
import diagnosisRoutes from "../modules/diagnosis/diagnosis.route.js";
import cropProblemRoutes from "../modules/crop-problem/cropProblem.route.js";
import chatbotRoutes from "../modules/chatbot/chatbot.route.js";
import weatherRoutes from "../modules/weather/weather.route.js";
import actionReferenceRoutes from "../modules/action-reference/actionRef.route.js";
import adminRoutes from "../modules/admin/admin.route.js";
import notificationRoutes from "../modules/notification/notification.route.js";
import announcementRoutes from "../modules/announcement/announcement.route.js";

import { Router } from "express";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

router.use("/signup", signupRoutes);
router.use("/users", userRoutes);
router.use("/videos", videoRoutes);
router.use("/diagnosis", diagnosisRoutes);
router.use("/crop-problems", cropProblemRoutes);
router.use("/chatbot", chatbotRoutes);
router.use("/weather", weatherRoutes);
router.use("/actionRef", actionReferenceRoutes);
router.use("/admin", adminRoutes);
router.use("/notifications", notificationRoutes);
router.use("/announcements", announcementRoutes);

export default router;
