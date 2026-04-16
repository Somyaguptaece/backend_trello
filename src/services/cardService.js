import createError from "http-errors";

import prisma from "../utils/prisma.js";

async function ensureCard(cardId) {
  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: {
      list: true,
      checklist: {
        include: {
          items: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!card) {
    throw createError(404, "Card not found");
  }

  return card;
}

async function normalizeCardOrders(listId, tx = prisma) {
  const cards = await tx.card.findMany({
    where: { listId },
    orderBy: { order: "asc" },
  });

  await Promise.all(
    cards.map((card, index) =>
      tx.card.update({
        where: { id: card.id },
        data: { order: 1000 + index },
      }),
    ),
  );
  await Promise.all(
    cards.map((card, index) =>
      tx.card.update({
        where: { id: card.id },
        data: { order: index },
      }),
    ),
  );
}

async function logActivity({ boardId, cardId, userId, action, details }) {
  await prisma.activityLog.create({
    data: { boardId, cardId, userId, action, details },
  });
}

export async function createCard(data, userId) {
  const list = await prisma.list.findUnique({ where: { id: data.listId } });
  if (!list) {
    throw createError(404, "List not found");
  }

  const maxOrder = await prisma.card.aggregate({
    where: { listId: data.listId },
    _max: { order: true },
  });

  const card = await prisma.card.create({
    data: {
      title: data.title,
      description: data.description,
      listId: data.listId,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      order: (maxOrder._max.order ?? -1000) + 1000,
      checklist: data.checklistItems?.length
        ? {
            create: {
              title: "Checklist",
              items: {
                create: data.checklistItems.map((item, index) => ({
                  title: item.title,
                  completed: Boolean(item.completed),
                  order: index,
                })),
              },
            },
          }
        : undefined,
      labels: data.labelIds?.length
        ? { create: data.labelIds.map((labelId) => ({ labelId })) }
        : undefined,
      members: data.memberIds?.length
        ? { create: data.memberIds.map((userIdValue) => ({ userId: userIdValue })) }
        : undefined,
    },
  });

  await logActivity({
    boardId: list.boardId,
    cardId: card.id,
    userId,
    action: "CARD_CREATED",
    details: `Created card "${card.title}"`,
  });

  return card;
}

export async function updateCard(cardId, data, userId) {
  const existing = await ensureCard(cardId);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.cardLabel.deleteMany({ where: { cardId } });
    await tx.cardMember.deleteMany({ where: { cardId } });

    if (existing.checklist) {
      await tx.checklistItem.deleteMany({ where: { checklistId: existing.checklist.id } });
      await tx.checklist.delete({ where: { id: existing.checklist.id } });
    }

    return tx.card.update({
      where: { id: cardId },
      data: {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        labels: data.labelIds?.length
          ? { create: data.labelIds.map((labelId) => ({ labelId })) }
          : undefined,
        members: data.memberIds?.length
          ? { create: data.memberIds.map((memberId) => ({ userId: memberId })) }
          : undefined,
        checklist: {
          create: {
            title: data.checklistTitle || "Checklist",
            items: {
              create: (data.checklistItems || []).map((item, index) => ({
                title: item.title,
                completed: Boolean(item.completed),
                order: index,
              })),
            },
          },
        },
      },
    });
  });

  await logActivity({
    boardId: existing.list.boardId,
    cardId,
    userId,
    action: "CARD_UPDATED",
    details: `Updated card "${updated.title}"`,
  });

  return updated;
}

export async function deleteCard(cardId, userId) {
  const existing = await ensureCard(cardId);

  await logActivity({
    boardId: existing.list.boardId,
    cardId: null,
    userId,
    action: "CARD_DELETED",
    details: `Deleted card "${existing.title}"`,
  });
  await prisma.card.delete({ where: { id: cardId } });
  await normalizeCardOrders(existing.listId);
}

export async function moveCard(cardId, data, userId) {
  const existing = await ensureCard(cardId);
  const destinationList = await prisma.list.findUnique({ where: { id: data.targetListId } });
  if (!destinationList) {
    throw createError(404, "Destination list not found");
  }

  await prisma.$transaction(async (tx) => {
    const sameListMove = existing.listId === data.targetListId;
    const sourceCards = await tx.card.findMany({
      where: { listId: existing.listId },
      orderBy: { order: "asc" },
    });
    const destinationCards = sameListMove
      ? sourceCards
      : await tx.card.findMany({
          where: { listId: data.targetListId },
          orderBy: { order: "asc" },
        });

    const sourceWithoutActive = sourceCards.filter((card) => card.id !== cardId);
    const destinationWithoutActive = destinationCards.filter((card) => card.id !== cardId);
    const insertIndex = Math.min(Math.max(data.targetIndex, 0), destinationWithoutActive.length);

    const nextSourceCards = sameListMove ? [] : sourceWithoutActive;
    const nextDestinationCards = [...destinationWithoutActive];
    nextDestinationCards.splice(insertIndex, 0, { id: cardId, listId: data.targetListId });

    await tx.card.update({
      where: { id: cardId },
      data: {
        listId: data.targetListId,
        order: 9999,
      },
    });

    await Promise.all([
      ...nextSourceCards.map((card, index) =>
        tx.card.update({
          where: { id: card.id },
          data: { order: 1000 + index },
        }),
      ),
      ...nextDestinationCards.map((card, index) =>
        tx.card.update({
          where: { id: card.id },
          data: { order: 2000 + index },
        }),
      ),
    ]);

    await Promise.all([
      ...nextSourceCards.map((card, index) =>
        tx.card.update({
          where: { id: card.id },
          data: { order: index },
        }),
      ),
      ...nextDestinationCards.map((card, index) =>
        tx.card.update({
          where: { id: card.id },
          data: { order: index },
        }),
      ),
    ]);
  });

  await logActivity({
    boardId: destinationList.boardId,
    cardId,
    userId,
    action: "CARD_MOVED",
    details: `Moved card to "${destinationList.title}"`,
  });
}

export async function addComment(cardId, content, userId) {
  const existing = await ensureCard(cardId);

  const comment = await prisma.comment.create({
    data: {
      cardId,
      userId,
      content,
    },
    include: { user: true },
  });

  await logActivity({
    boardId: existing.list.boardId,
    cardId,
    userId,
    action: "COMMENT_ADDED",
    details: "Added a card comment",
  });

  return comment;
}
