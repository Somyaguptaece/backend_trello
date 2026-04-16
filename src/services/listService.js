import createError from "http-errors";

import prisma from "../utils/prisma.js";

async function normalizeListOrders(boardId, tx = prisma) {
  const lists = await tx.list.findMany({
    where: { boardId },
    orderBy: { order: "asc" },
  });

  await Promise.all(
    lists.map((list, index) =>
      tx.list.update({
        where: { id: list.id },
        data: { order: 1000 + index },
      }),
    ),
  );
  await Promise.all(
    lists.map((list, index) =>
      tx.list.update({
        where: { id: list.id },
        data: { order: index },
      }),
    ),
  );
}

async function logBoardActivity(boardId, userId, action, details) {
  await prisma.activityLog.create({
    data: { boardId, userId, action, details },
  });
}

export async function createList(data, userId) {
  const maxOrder = await prisma.list.aggregate({
    where: { boardId: data.boardId },
    _max: { order: true },
  });

  const list = await prisma.list.create({
    data: {
      title: data.title,
      boardId: data.boardId,
      order: (maxOrder._max.order ?? -1000) + 1000,
    },
  });

  await logBoardActivity(data.boardId, userId, "LIST_CREATED", `Created list "${list.title}"`);
  return list;
}

export async function updateList(listId, data, userId) {
  const existing = await prisma.list.findUnique({ where: { id: listId } });
  if (!existing) {
    throw createError(404, "List not found");
  }

  const updated = await prisma.list.update({
    where: { id: listId },
    data: { title: data.title },
  });

  await logBoardActivity(existing.boardId, userId, "LIST_UPDATED", `Renamed list to "${updated.title}"`);
  return updated;
}

export async function deleteList(listId, userId) {
  const existing = await prisma.list.findUnique({ where: { id: listId } });
  if (!existing) {
    throw createError(404, "List not found");
  }

  await prisma.list.delete({ where: { id: listId } });
  await normalizeListOrders(existing.boardId);
  await logBoardActivity(existing.boardId, userId, "LIST_DELETED", `Deleted list "${existing.title}"`);
}

export async function reorderLists(boardId, orderedIds, userId) {
  const lists = await prisma.list.findMany({
    where: { boardId },
    select: { id: true },
  });

  if (lists.length !== orderedIds.length) {
    throw createError(400, "Ordered list ids do not match the board");
  }

  const currentIds = [...lists.map((list) => list.id)].sort();
  const nextIds = [...orderedIds].sort();
  if (JSON.stringify(currentIds) !== JSON.stringify(nextIds)) {
    throw createError(400, "List reorder payload is invalid");
  }

  await prisma.$transaction(async (tx) => {
    await Promise.all(
      orderedIds.map((id, index) =>
        tx.list.update({
          where: { id },
          data: { order: 1000 + index },
        }),
      ),
    );

    await Promise.all(
      orderedIds.map((id, index) =>
        tx.list.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );
  });

  await logBoardActivity(boardId, userId, "LIST_REORDERED", "Reordered board lists");
}
