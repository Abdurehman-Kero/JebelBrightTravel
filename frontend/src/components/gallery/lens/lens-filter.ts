// Which photos the lens gallery shows, and in what order: search, album filters, "featured only", and the sort (the
// original order, favourites first, or a shuffle). Pure functions, unit-tested in lens-filter.test.ts.

export type SortMode = "default" | "featured" | "random";

export type LensFilter = {
  featuredOnly: boolean;
  /** Album ids; empty = every album. */
  categories: string[];
  query: string;
  sort: SortMode;
  /** The shuffle: the same seed gives the same order, a new seed a new one. */
  seed: number;
};

export const noFilter: LensFilter = { featuredOnly: false, categories: [], query: "", sort: "default", seed: 1 };

export type Findable = { id: string; title: string; category: string; categoryLabel: string };

/** Lower case without accents or diacritics, so "Hará" finds "hara" and Arabic or Ethiopic text is compared as written. */
export const normalize = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** A small seeded random generator (mulberry32): enough for a shuffle, and repeatable in tests. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const random = seededRandom(seed);
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** How many filters are on (the number in the "Filters (2)" button): each album, and "featured only". */
export const activeFilterCount = (filter: LensFilter): number => filter.categories.length + (filter.featuredOnly ? 1 : 0);

export function selectPhotos<T extends Findable>(photos: readonly T[], featuredIds: readonly string[], filter: LensFilter): T[] {
  const featured = new Set(featuredIds);
  const words = normalize(filter.query).split(/\s+/).filter(Boolean);
  let result = photos.filter((photo) => {
    if (filter.featuredOnly && !featured.has(photo.id)) return false;
    if (filter.categories.length > 0 && !filter.categories.includes(photo.category)) return false;
    if (words.length === 0) return true;
    const haystack = normalize(`${photo.title} ${photo.categoryLabel}`);
    return words.every((word) => haystack.includes(word));
  });
  if (filter.sort === "featured") {
    result = [...result].sort((a, b) => Number(featured.has(b.id)) - Number(featured.has(a.id)));
  } else if (filter.sort === "random") {
    result = seededShuffle(result, filter.seed);
  }
  return result;
}
