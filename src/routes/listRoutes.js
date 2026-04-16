import { Router } from "express";
import { z } from "zod";

import {
  createListController,
  deleteListController,
  reorderListsController,
  updateListController,
} from "../controllers/listController.js";
import { attachRequestContext } from "../middleware/requestContext.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

const createListSchema = z.object({
  body: z.object({
    boardId: z.string().min(1),
    title: z.string().min(1).max(120),
  }),
  params: z.object({}),
  query: z.object({}),
});

const updateListSchema = z.object({
  params: z.object({
    listId: z.string().min(1),
  }),
  body: z.object({
    title: z.string().min(1).max(120),
  }),
  query: z.object({}),
});

const reorderListsSchema = z.object({
  body: z.object({
    boardId: z.string().min(1),
    orderedIds: z.array(z.string().min(1)).min(1),
  }),
  params: z.object({}),
  query: z.object({}),
});

const listIdSchema = z.object({
  params: z.object({
    listId: z.string().min(1),
  }),
  body: z.object({}),
  query: z.object({}),
});

router.use(attachRequestContext);
router.patch("/reorder", validate(reorderListsSchema), reorderListsController);
router.post("/", validate(createListSchema), createListController);
router.patch("/:listId", validate(updateListSchema), updateListController);
router.delete("/:listId", validate(listIdSchema), deleteListController);

export default router;
