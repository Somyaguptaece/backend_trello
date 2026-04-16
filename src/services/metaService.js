import prisma from "../utils/prisma.js";

export async function getMeta() {
  const [users, boards] = await Promise.all([
    prisma.user.findMany({ orderBy: { name: "asc" } }),
    prisma.board.findMany({
      select: {
        id: true,
        title: true,
        background: true,
        createdAt: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return { users, boards };
}
