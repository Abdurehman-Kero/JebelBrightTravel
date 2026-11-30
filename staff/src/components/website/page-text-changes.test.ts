import { describe, expect, it } from "vitest";
import { changedTexts, missingEnglish } from "./page-text-changes";

const keys = ["why.title", "why.items.licensed.title", "legal.terms.body"];

describe("what a page-text form saves", () => {
  const saved = { "why.title": { en: "Why *us*", om: "Maaliif" }, "why.items.licensed.title": { en: "Licensed" }, "legal.terms.body": null };

  it("is nothing when no box was touched, even if a language is saved as empty text", () => {
    expect(changedTexts(keys, { "why.title": { en: "Why *us*", om: "Maaliif", am: "" }, "why.items.licensed.title": { en: "Licensed" }, "legal.terms.body": { en: "" } }, saved)).toEqual([]);
  });

  it("is only the fields that changed, without their empty languages", () => {
    const changes = changedTexts(keys, { "why.title": { en: "Why *Jebel*", om: "Maaliif", am: "  " }, "why.items.licensed.title": { en: "Licensed" }, "legal.terms.body": { en: "" } }, saved);
    expect(changes).toEqual([{ key: "why.title", value: { en: "Why *Jebel*", om: "Maaliif" } }]);
  });

  it("sees a new language, a removed language and a first text", () => {
    const changes = changedTexts(keys, { "why.title": { en: "Why *us*" }, "why.items.licensed.title": { en: "Licensed", ar: "مرخص" }, "legal.terms.body": { en: "## Rules" } }, saved);
    expect(changes.map((change) => change.key)).toEqual(["why.title", "why.items.licensed.title", "legal.terms.body"]);
  });

  it("does not care in which order the languages were typed", () => {
    expect(changedTexts(["a"], { a: { om: "x", en: "y" } as never }, { a: { en: "y", om: "x" } })).toEqual([]);
  });

  it("sends an emptied legal page as an empty text (the API takes the page down)", () => {
    expect(changedTexts(["legal.terms.body"], { "legal.terms.body": { en: "" } }, { "legal.terms.body": { en: "Old text" } })).toEqual([{ key: "legal.terms.body", value: {} }]);
  });
});

describe("the English wording a text needs", () => {
  it("is asked for every field except in a legal page", () => {
    expect(missingEnglish(keys, { "why.title": { en: "  " }, "why.items.licensed.title": { en: "Licensed" }, "legal.terms.body": { en: "" } }, false)).toEqual(["why.title", "legal.terms.body"]);
    expect(missingEnglish(keys, { "why.title": { en: "" }, "why.items.licensed.title": { en: "" }, "legal.terms.body": { en: "" } }, true)).toEqual([]);
  });
});
