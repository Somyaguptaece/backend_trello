import { Router } from "express";

import { getMetaController } from "../controllers/metaController.js";

const router = Router();

router.get("/", getMetaController);

export default router;
