import { Router } from "express";
import { actionRefController } from "./index.js";

const router = Router();

const controller = actionRefController;

router.post("/", controller.create);
router.post("/bulk", controller.bulkUpsert);
router.get("/", controller.getList);
router.get("/:actionRef", controller.getByActionRef);
router.patch("/:actionRef", controller.update);
router.delete("/:actionRef", controller.delete);

export default router;
