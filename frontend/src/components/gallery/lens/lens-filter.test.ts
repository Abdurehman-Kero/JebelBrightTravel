import { describe, expect, it } from "vitest";
import { activeFilterCount, noFilter, normalize, seededShuffle, selectPhotos, type LensFilter } from "./lens-filter";

const photos = [
  { id: "a", title: "Makkah clock tower", category: "umrah", categoryLabel: "Umrah" },
  { id: "b", title: "Prophet's Mosque, Madinah", category: "umrah", categoryLabel: "Umrah" },
  { id: "c", title: "Harar, the walled city", category: "tours", categoryLabel: "Tours" },
  { id: "d", title: "Bale Mountains", category: "tours", categoryLabel: "Tours" },
  { id: "e", title: "Our pilgrims", category: "travelers", categoryLabel: "Our travelers" },
];
const featured = ["b", "d"];
const ids = (list: { id: string }[]) => list.map((p) => p.id).join("");
const filter = (changes: Partial<LensFilter>): LensFilter => ({ ...noFilter, ...changes });

describe("selectPhotos", () => {
  it("shows everything, in order, when nothing is chosen", () => {
    expect(ids(selectPhotos(photos, featured, noFilter))).toBe("abcde");
  });

  it("narrows by album, by several albums, and to the favourites", () => {
    expect(ids(selectPhotos(photos, featured, filter({ categories: ["tours"] })))).toBe("cd");
    expect(ids(selectPhotos(photos, featured, filter({ categories: ["tours", "travelers"] })))).toBe("cde");
    expect(ids(selectPhotos(photos, featured, filter({ featuredOnly: true })))).toBe("bd");
    expect(ids(selectPhotos(photos, featured, filter({ featuredOnly: true, categories: ["tours"] })))).toBe("d");
  });

  it("searches the caption and the album name, ignoring case and accents, every word having to match", () => {
    expect(ids(selectPhotos(photos, featured, filter({ query: "mosque" })))).toBe("b");
    expect(ids(selectPhotos(photos, featured, filter({ query: "  HARAR  " })))).toBe("c");
    expect(ids(selectPhotos(photos, featured, filter({ query: "umrah" })))).toBe("ab");
    expect(ids(selectPhotos(photos, featured, filter({ query: "mountains bale" })))).toBe("d");
    expect(ids(selectPhotos(photos, featured, filter({ query: "mountains umrah" })))).toBe("");
    expect(ids(selectPhotos([{ id: "x", title: "Hará", category: "t", categoryLabel: "T" }], [], filter({ query: "hara" })))).toBe("x");
  });

  it("sorts the favourites first without losing the order inside each group", () => {
    expect(ids(selectPhotos(photos, featured, filter({ sort: "featured" })))).toBe("bdace");
  });

  it("shuffles the same way for the same seed and differently for another", () => {
    const one = ids(selectPhotos(photos, featured, filter({ sort: "random", seed: 7 })));
    expect(one).toBe(ids(selectPhotos(photos, featured, filter({ sort: "random", seed: 7 }))));
    expect([...one].sort().join("")).toBe("abcde");
    const others = new Set([1, 2, 3, 4, 5, 6].map((seed) => ids(selectPhotos(photos, featured, filter({ sort: "random", seed })))));
    expect(others.size).toBeGreaterThan(1);
  });

  it("keeps the choice when filtering and shuffling together", () => {
    const result = selectPhotos(photos, featured, filter({ categories: ["umrah"], sort: "random", seed: 3 }));
    expect(ids(result).split("").sort().join("")).toBe("ab");
  });
});

describe("the helpers", () => {
  it("counts the filters that are on", () => {
    expect(activeFilterCount(noFilter)).toBe(0);
    expect(activeFilterCount(filter({ categories: ["a", "b"], featuredOnly: true }))).toBe(3);
    expect(activeFilterCount(filter({ query: "x", sort: "random" }))).toBe(0); // search and sort have their own controls
  });

  it("shuffles without losing or repeating a photo, and without touching the original", () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = seededShuffle(original, 42);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(original);
    expect(original).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(shuffled).not.toEqual(original);
  });

  it("normalizes text of any script", () => {
    expect(normalize("  Café ")).toBe("cafe");
    expect(normalize("ሰላም")).toBe("ሰላም");
    expect(normalize("المعرض")).toBe("المعرض");
  });
});
