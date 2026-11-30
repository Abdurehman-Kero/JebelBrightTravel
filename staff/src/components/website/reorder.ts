/**
 * Moves one item a place up or down and says which ids to save. With `groupOf` (the questions of the FAQ, which are ordered
 * topic by topic) the item moves only among the members of its own group, and those members keep the places in the list that
 * the group already held, so the items of other groups never change place. Without it the whole list is one group.
 * Returns `null` when the item is not there or already at that end.
 */
export function moveWithin<T extends { id: string }>(items: T[], id: string, direction: -1 | 1, groupOf?: (item: T) => string): { next: T[]; ids: string[] } | null {
  const item = items.find((entry) => entry.id === id);
  if (!item) return null;
  const key = groupOf?.(item);
  const slots = items.flatMap((entry, index) => (groupOf === undefined || groupOf(entry) === key ? [index] : []));
  const members = slots.map((index) => items[index]!);
  const from = members.findIndex((entry) => entry.id === id);
  const to = from + direction;
  if (to < 0 || to >= members.length) return null;
  [members[from], members[to]] = [members[to]!, members[from]!];
  const next = [...items];
  slots.forEach((slot, order) => {
    next[slot] = members[order]!;
  });
  return { next, ids: members.map((entry) => entry.id) };
}
