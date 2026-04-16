import createError from "http-errors";

import prisma from "../utils/prisma.js";

export async function createLabel(data, userId) {
  const board = await prisma.board.findUnique({
    where: { id: data.boardId },
  });

  if (!board) {
    throw createError(404, "Board not found");
  }

  const label = await prisma.label.create({
    data: {
      boardId: data.boardId,
      name: data.name,
      color: data.color,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "LABEL_CREATED",
      details: `Created label "${label.name}"`,
      boardId: data.boardId,
      userId,
    },
  });

  return label;
}
