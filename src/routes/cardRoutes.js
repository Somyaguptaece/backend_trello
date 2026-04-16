import { Router } from "express";
import { z } from "zod";

import {
  addCommentController,
  createCardController,
  deleteCardController,
  moveCardController,
  updateCardController,
} from "../controllers/cardController.js";
import { attachRequestContext } from "../middleware/requestContext.js";
import { validate } from "../middleware/validationMiddleware.js";

const checklistItemSchema = z.object({
  title: z.string().min(1).max(160),
  completed: z.boolean().optional(),
});

const createCardSchema = z.object({
  body: z.object({
    listId: z.string().min(1),
    title: z.string().min(1).max(160),
    description: z.string().max(2000).optional().nullable(),
    dueDate: z.string().datetime().optional().nullable(),
    labelIds: z.array(z.string()).optional(),
    memberIds: z.array(z.string()).optional(),
    checklistItems: z.array(checklistItemSchema).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

const updateCardSchema = z.object({
  params: z.object({
    cardId: z.string().min(1),
  }),
  body: z.object({
    title: z.string().min(1).max(160),
    description: z.string().max(2000).optional().nullable(),
    dueDate: z.string().datetime().optional().nullable(),
    labelIds: z.array(z.string()).optional(),
    memberIds: z.array(z.string()).optional(),
    checklistTitle: z.string().max(120).optional(),
    checklistItems: z.array(checklistItemSchema).optional(),
  }),
  query: z.object({}),
});

const moveCardSchema = z.object({
  params: z.object({
    cardId: z.string().min(1),
  }),
  body: z.object({
    targetListId: z.string().min(1),
    targetIndex: z.number().int().nonnegative(),
  }),
  query: z.object({}),
});

const addCommentSchema = z.object({
  params: z.object({
    cardId: z.string().min(1),
  }),
  body: z.object({
    content: z.string().min(1).max(1000),
  }),
  query: z.object({}),
});

const cardIdSchema = z.object({
  params: z.object({
    cardId: z.string().min(1),
  }),
  body: z.object({}),
  query: z.object({}),
});

const router = Router();

router.use(attachRequestContext);
router.post("/", validate(createCardSchema), createCardController);
router.patch("/:cardId", validate(updateCardSchema), updateCardController);
router.delete("/:cardId", validate(cardIdSchema), deleteCardController);
router.patch("/:cardId/move", validate(moveCardSchema), moveCardController);
router.post("/:cardId/comments", validate(addCommentSchema), addCommentController);

export default router;
