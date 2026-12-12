import { announcementRepository } from "./announcement.repository.js";
import { AnnouncementService } from "./announcement.service.js";
import { AnnouncementController } from "./announcement.controller.js";
import { notificationService } from "../notification/notification.service.js";

export const announcementService = new AnnouncementService(
  announcementRepository,
  notificationService,
);

export const announcementController = new AnnouncementController(
  announcementService,
);
