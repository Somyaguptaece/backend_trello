const sortByOrder = (items) => [...items].sort((a, b) => a.order - b.order);

export function serializeBoard(board) {
  return {
    ...board,
    lists: sortByOrder(board.lists).map((list) => ({
      ...list,
      cards: sortByOrder(list.cards).map((card) => ({
        ...card,
        labels: card.labels.map(({ label }) => label),
        members: card.members.map(({ user }) => user),
        checklist: card.checklist
          ? {
              ...card.checklist,
              items: sortByOrder(card.checklist.items),
            }
          : null,
      })),
    })),
  };
}
