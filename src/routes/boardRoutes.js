import { Router } from "express";
import { z } from "zod";

import { createBoardController, getBoardController, listBoardsController } from "../controllers/boardController.js";
import { attachRequestContext } from "../middleware/requestContext.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

const createBoardSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(120),
    description: z.string().max(500).optional().nullable(),
    background: z.string().max(50).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

const boardIdSchema = z.object({
  params: z.object({
    boardId: z.string().min(1),
  }),
  body: z.object({}),
  query: z.object({}),
});

router.use(attachRequestContext);
router.get("/", listBoardsController);
router.post("/", validate(createBoardSchema), createBoardController);
router.get("/:boardId", validate(boardIdSchema), getBoardController);

export default router;
