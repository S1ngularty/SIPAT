import { AdminController } from "./admin.controller.js";
import { adminService } from "./admin.service.js";

export const adminController = new AdminController(adminService);
