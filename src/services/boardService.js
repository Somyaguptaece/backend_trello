import createError from "http-errors";

import prisma from "../utils/prisma.js";
import { serializeBoard } from "../utils/boardSerializer.js";

const boardInclude = {
  creator: true,
  labels: { orderBy: { createdAt: "asc" } },
  activities: {
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  },
  lists: {
    orderBy: { order: "asc" },
    include: {
      cards: {
        orderBy: { order: "asc" },
        include: {
          labels: { include: { label: true } },
          members: { include: { user: true } },
          checklist: {
            include: {
              items: {
                orderBy: { order: "asc" },
              },
            },
          },
          comments: {
            include: { user: true },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  },
};

export async function createBoard(data, userId) {
  const board = await prisma.board.create({
    data: {
      title: data.title,
      description: data.description,
      background: data.background || "aurora",
      creatorId: userId,
    },
    include: boardInclude,
  });

  await prisma.activityLog.create({
    data: {
      action: "BOARD_CREATED",
      details: `Created board "${board.title}"`,
      boardId: board.id,
      userId,
    },
  });

  return serializeBoard(board);
}

export async function getBoards() {
  return prisma.board.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      creator: true,
      _count: { select: { lists: true } },
    },
  });
}

export async function getBoardById(boardId) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: boardInclude,
  });

  if (!board) {
    throw createError(404, "Board not found");
  }

  return serializeBoard(board);
}
