import { NotificationController } from "./notification.controller.js";
import { notificationService } from "./notification.service.js";

export const notificationController = new NotificationController(
  notificationService,
);

export { notificationService } from "./notification.service.js";
export { NotificationModel } from "./notification.model.js";
