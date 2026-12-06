import { describe, expect, it } from "vitest";
import { pageOfPeople } from "./people-page";

const list = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("pageOfPeople", () => {
  it("shows a short list on one page: 'Showing 1–7 of 7'", () => {
    const page = pageOfPeople(list(7), 1);
    expect(page).toMatchObject({ page: 1, pages: 1, from: 1, to: 7, total: 7 });
    expect(page.items).toEqual(list(7));
  });

  it("cuts a longer list into pages of ten", () => {
    const second = pageOfPeople(list(23), 2);
    expect(second).toMatchObject({ page: 2, pages: 3, from: 11, to: 20, total: 23 });
    expect(second.items).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(pageOfPeople(list(23), 3)).toMatchObject({ from: 21, to: 23 });
  });

  it("an exact multiple of the page size has no empty page", () => {
    expect(pageOfPeople(list(20), 2)).toMatchObject({ pages: 2, from: 11, to: 20 });
  });

  it("falls back to a page that exists", () => {
    expect(pageOfPeople(list(7), 5)).toMatchObject({ page: 1, from: 1, to: 7 });
    expect(pageOfPeople(list(23), 0)).toMatchObject({ page: 1 });
    expect(pageOfPeople(list(23), Number.NaN)).toMatchObject({ page: 1 });
  });

  it("an empty list is one empty page", () => {
    expect(pageOfPeople([], 1)).toMatchObject({ items: [], page: 1, pages: 1, from: 0, to: 0, total: 0 });
  });
});
