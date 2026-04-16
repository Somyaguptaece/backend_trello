import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.activityLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.cardMember.deleteMany();
  await prisma.cardLabel.deleteMany();
  await prisma.card.deleteMany();
  await prisma.label.deleteMany();
  await prisma.list.deleteMany();
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();

  const [alice, bob, clara] = await Promise.all([
    prisma.user.create({
      data: {
        id: "seed-user-1",
        name: "Alice Morgan",
        email: "alice@example.com",
        avatarColor: "#0f766e",
      },
    }),
    prisma.user.create({
      data: {
        id: "seed-user-2",
        name: "Bob Chen",
        email: "bob@example.com",
        avatarColor: "#1d4ed8",
      },
    }),
    prisma.user.create({
      data: {
        id: "seed-user-3",
        name: "Clara James",
        email: "clara@example.com",
        avatarColor: "#be123c",
      },
    }),
  ]);

  const board = await prisma.board.create({
    data: {
      title: "Scaler Product Sprint",
      description: "A Trello-style project board for managing feature work.",
      background: "aurora",
      creatorId: alice.id,
    },
  });

  const [design, build, qa] = await Promise.all([
    prisma.list.create({ data: { title: "Design Queue", order: 0, boardId: board.id } }),
    prisma.list.create({ data: { title: "In Progress", order: 1, boardId: board.id } }),
    prisma.list.create({ data: { title: "Review & QA", order: 2, boardId: board.id } }),
  ]);

  const [labelUi, labelApi, labelUrgent] = await Promise.all([
    prisma.label.create({ data: { name: "UI", color: "#06b6d4", boardId: board.id } }),
    prisma.label.create({ data: { name: "API", color: "#8b5cf6", boardId: board.id } }),
    prisma.label.create({ data: { name: "Urgent", color: "#ef4444", boardId: board.id } }),
  ]);

  const card1 = await prisma.card.create({
    data: {
      title: "Design card detail modal",
      description: "Create a polished modal with labels, due date, checklist, and comments.",
      order: 0,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      listId: design.id,
      labels: { create: [{ labelId: labelUi.id }] },
      members: { create: [{ userId: alice.id }] },
      checklist: {
        create: {
          title: "Launch checklist",
          items: {
            create: [
              { title: "Sketch interaction states", order: 0, completed: true },
              { title: "Review with product", order: 1, completed: false },
            ],
          },
        },
      },
      comments: { create: [{ content: "Keep the modal compact on mobile.", userId: bob.id }] },
    },
  });

  const card2 = await prisma.card.create({
    data: {
      title: "Implement board fetch API",
      description: "Return nested lists, cards, labels, comments, and member data.",
      order: 0,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      listId: build.id,
      labels: { create: [{ labelId: labelApi.id }, { labelId: labelUrgent.id }] },
      members: { create: [{ userId: bob.id }, { userId: clara.id }] },
      checklist: {
        create: {
          title: "Backend tasks",
          items: {
            create: [
              { title: "Define Prisma schema", order: 0, completed: true },
              { title: "Build services layer", order: 1, completed: false },
              { title: "Add validation middleware", order: 2, completed: false },
            ],
          },
        },
      },
    },
  });

  await prisma.card.create({
    data: {
      title: "Test drag and drop flows",
      description: "Verify same-list reorder and cross-list transfers.",
      order: 0,
      listId: qa.id,
      members: { create: [{ userId: clara.id }] },
      labels: { create: [{ labelId: labelUi.id }] },
    },
  });

  await prisma.activityLog.createMany({
    data: [
      {
        action: "BOARD_CREATED",
        details: "Created the sample sprint board",
        boardId: board.id,
        userId: alice.id,
      },
      {
        action: "CARD_CREATED",
        details: "Added API delivery card",
        boardId: board.id,
        cardId: card2.id,
        userId: bob.id,
      },
      {
        action: "CARD_UPDATED",
        details: "Refined modal design scope",
        boardId: board.id,
        cardId: card1.id,
        userId: alice.id,
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
