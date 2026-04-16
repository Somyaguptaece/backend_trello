import { createList, deleteList, reorderLists, updateList } from "../services/listService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createListController = asyncHandler(async (req, res) => {
  const list = await createList(req.validated.body, req.userId);
  res.status(201).json(list);
});

export const updateListController = asyncHandler(async (req, res) => {
  const list = await updateList(req.validated.params.listId, req.validated.body, req.userId);
  res.json(list);
});

export const deleteListController = asyncHandler(async (req, res) => {
  await deleteList(req.validated.params.listId, req.userId);
  res.status(204).send();
});

export const reorderListsController = asyncHandler(async (req, res) => {
  await reorderLists(req.validated.body.boardId, req.validated.body.orderedIds, req.userId);
  res.status(204).send();
});
