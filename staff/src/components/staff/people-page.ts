/** How many people one page of the Settings list shows. */
export const peoplePerPage = 10;

export type PeoplePage<T> = {
  /** The people of this page. */
  items: T[];
  /** The page shown (1 to `pages`): a page that no longer exists, after someone was removed, falls back to the last. */
  page: number;
  pages: number;
  /** The numbers of "Showing 1–7 of 7": the first and last person on this page (both 0 when the list is empty). */
  from: number;
  to: number;
  total: number;
};

/** Cuts the list into pages. The list is short (an agency's staff), so this runs in the browser. */
export function pageOfPeople<T>(people: readonly T[], wanted: number, size = peoplePerPage): PeoplePage<T> {
  const total = people.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, Math.trunc(wanted) || 1), pages);
  const start = (page - 1) * size;
  const items = people.slice(start, start + size);
  return { items, page, pages, from: items.length === 0 ? 0 : start + 1, to: start + items.length, total };
}
