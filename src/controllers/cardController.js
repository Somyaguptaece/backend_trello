import { addComment, createCard, deleteCard, moveCard, updateCard } from "../services/cardService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createCardController = asyncHandler(async (req, res) => {
  const card = await createCard(req.validated.body, req.userId);
  res.status(201).json(card);
});

export const updateCardController = asyncHandler(async (req, res) => {
  const card = await updateCard(req.validated.params.cardId, req.validated.body, req.userId);
  res.json(card);
});

export const deleteCardController = asyncHandler(async (req, res) => {
  await deleteCard(req.validated.params.cardId, req.userId);
  res.status(204).send();
});

export const moveCardController = asyncHandler(async (req, res) => {
  await moveCard(req.validated.params.cardId, req.validated.body, req.userId);
  res.status(204).send();
});

export const addCommentController = asyncHandler(async (req, res) => {
  const comment = await addComment(req.validated.params.cardId, req.validated.body.content, req.userId);
  res.status(201).json(comment);
});
