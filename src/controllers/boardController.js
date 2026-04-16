import { createBoard, getBoardById, getBoards } from "../services/boardService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listBoardsController = asyncHandler(async (_req, res) => {
  const boards = await getBoards();
  res.json(boards);
});

export const createBoardController = asyncHandler(async (req, res) => {
  const board = await createBoard(req.validated.body, req.userId);
  res.status(201).json(board);
});

export const getBoardController = asyncHandler(async (req, res) => {
  const board = await getBoardById(req.validated.params.boardId);
  res.json(board);
});
