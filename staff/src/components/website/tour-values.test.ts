import { describe, expect, it } from "vitest";
import { blankTour, checkTour, tourBody, tourValues } from "./tour-values";

describe("the tour form", () => {
  it("asks for the English name and short description, and for numbers that make sense", () => {
    expect(checkTour(blankTour())).toEqual({ title: "english", text: "english" });
    const values = { ...blankTour(), title: { en: "Harar" }, text: { en: "The walled city." } };
    expect(checkTour(values)).toEqual({});
    expect(checkTour({ ...values, days: "0", nights: "2.5", rating: "6" })).toEqual({ days: "invalid", nights: "invalid", rating: "invalid" });
    expect(checkTour({ ...values, days: "3", nights: "0", rating: "4,7" })).toEqual({});
  });

  it("wants the English wording of an optional text once any language of it is written", () => {
    const values = { ...blankTour(), title: { en: "Harar" }, text: { en: "x" }, location: { en: "", am: "ሐረሪ" } };
    expect(checkTour(values)).toEqual({ location: "english" });
  });

  it("sends empty parts as null, numbers as numbers and the rest as typed", () => {
    const body = tourBody({ ...blankTour(), title: { en: "Harar", om: " " }, text: { en: "x" }, rating: "4.7", days: "3", includes: { en: "Mosques\nMarkets" }, photoCredit: "  " });
    expect(body).toMatchObject({ title: { en: "Harar" }, location: null, details: null, theme: null, days: 3, nights: null, rating: 4.7, includes: { en: "Mosques\nMarkets" }, photoId: null, photoCredit: null, published: true });
  });

  it("opens a saved tour with its values", () => {
    const saved = { id: "1", title: { en: "Harar" }, text: { en: "x" }, location: null, category: { en: "Heritage" }, theme: "culture" as const, days: 3, nights: 2, rating: 4.7, details: null, includes: null, highlight: null, photo: null, photoCredit: null, focusX: 10, focusY: 20, featured: true, position: 0, published: false };
    expect(tourValues(saved)).toMatchObject({ location: { en: "" }, category: { en: "Heritage" }, theme: "culture", days: "3", nights: "2", rating: "4.7", featured: true, published: false });
  });
});
