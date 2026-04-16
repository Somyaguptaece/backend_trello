import { Router } from "express";
import { z } from "zod";

import { createLabelController } from "../controllers/labelController.js";
import { attachRequestContext } from "../middleware/requestContext.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

const createLabelSchema = z.object({
  body: z.object({
    boardId: z.string().min(1),
    name: z.string().min(1).max(60),
    color: z.string().min(4).max(20),
  }),
  params: z.object({}),
  query: z.object({}),
});

router.use(attachRequestContext);
router.post("/", validate(createLabelSchema), createLabelController);

export default router;
