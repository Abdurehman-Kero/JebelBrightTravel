import { describe, expect, it } from "vitest";
import { en } from "@/i18n/dictionaries/en";
import { bookHref, durationText, homeTours, relatedTours, themeCounts } from "./tour-format";

const t = en.tours;
const common = en.common;

describe("tour packages in words", () => {
  it("says how long a trip is the way travellers do", () => {
    expect(durationText({ days: 1, nights: 0 }, t, common)).toBe("Full day");
    expect(durationText({ days: 2, nights: 1 }, t, common)).toBe("2 days / 1 night");
    expect(durationText({ days: 4, nights: 3 }, t, common)).toBe("4 days / 3 nights");
    expect(durationText({ days: 3, nights: null }, t, common)).toBe("3 days");
    expect(durationText({ days: null, nights: 2 }, t, common)).toBeNull();
  });

  it("asks the request form about the trip by name", () => {
    expect(bookHref("am", "Arba Minch & Nechisar")).toBe("/am/request?service=tours&details=Arba%20Minch%20%26%20Nechisar");
  });

  it("offers only the filter groups that have tours", () => {
    expect(themeCounts([{ theme: "culture" }, { theme: "nature" }, { theme: "culture" }, { theme: null }])).toEqual([
      { theme: "nature", count: 1 },
      { theme: "culture", count: 2 },
    ]);
  });

  it("puts the marked tours on the home page, or the first three when none is marked", () => {
    const tours = [1, 2, 3, 4, 5].map((n) => ({ n, featured: n === 4 }));
    expect(homeTours(tours).map((tour) => tour.n)).toEqual([4]);
    expect(homeTours(tours.map((tour) => ({ ...tour, featured: false }))).map((tour) => tour.n)).toEqual([1, 2, 3]);
  });

  it("offers journeys of the same group first, then the next ones, never the page's own", () => {
    const tours = (["a:nature", "b:culture", "c:nature", "d:relax", "e:culture"] as const).map((entry) => {
      const [slug, theme] = entry.split(":");
      return { slug, theme: theme as "nature" | "culture" | "relax" };
    });
    expect(relatedTours(tours, tours[1]!).map((tour) => tour.slug)).toEqual(["e", "c", "d"]);
    expect(relatedTours(tours, tours[4]!).map((tour) => tour.slug)).toEqual(["b", "a", "c"]);
  });
});
