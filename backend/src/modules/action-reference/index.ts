import { ActionRefRepository } from "./actionRef.repository.js";
import { ActionRefService } from "./actionRef.service.js";
import { ActionRefController } from "./actionRef.controller.js";

export const actionRefRepository = new ActionRefRepository();
export const actionRefService = new ActionRefService(actionRefRepository);
export const actionRefController = new ActionRefController(actionRefService);
