import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { am } from "@/i18n/dictionaries/am";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { om } from "@/i18n/dictionaries/om";
import { so } from "@/i18n/dictionaries/so";
import { ti } from "@/i18n/dictionaries/ti";
import { applyPageTexts, legalBlocks, legalBody } from "./page-texts";

describe("applyPageTexts", () => {
  it("puts the text staff wrote in its place, in the visitor's language, and leaves everything else as it was", () => {
    const t = applyPageTexts(en, { "why.items.licensed.title": { en: "Registered and trusted", om: "Galmaa'ee amanamaa" } }, "om");
    expect(t.why.items.licensed.title).toBe("Galmaa'ee amanamaa");
    expect(t.why.items.licensed.text).toBe(en.why.items.licensed.text);
    expect(t.why.items.support).toBe(en.why.items.support); // untouched branches are shared, not copied
    expect(t.nav).toBe(en.nav);
  });

  it("shows the English wording of staff for a language they wrote nothing in", () => {
    expect(applyPageTexts(om, { "about.title": { en: "Halal *journeys*" } }, "om").about.title).toBe("Halal *journeys*");
    expect(applyPageTexts(ar, { "about.title": { en: "Halal *journeys*", ar: "   " } }, "ar").about.title).toBe("Halal *journeys*");
  });

  it("never changes the dictionary it was given", () => {
    const before = JSON.stringify(en.how);
    const t = applyPageTexts(en, { "how.title": { en: "Changed" }, "how.steps.pay.text": { en: "Also changed" } }, "en");
    expect(t.how.title).toBe("Changed");
    expect(t.how.steps.pay.text).toBe("Also changed");
    expect(JSON.stringify(en.how)).toBe(before);
    expect(t).not.toBe(en);
  });

  it("ignores a key that is not a text of the dictionary, and an empty text", () => {
    const t = applyPageTexts(en, { "legal.terms.body": { en: "Terms" }, "nope.nothing": { en: "x" }, "why.items": { en: "an object, not a text" }, "how.title": { en: "  " } }, "en");
    expect(t).toBe(en); // nothing applied: the same object comes back
    expect(applyPageTexts(en, {}, "en")).toBe(en);
  });
});

describe("the texts staff can edit exist in every dictionary", () => {
  const seeded = JSON.parse(readFileSync(resolve(import.meta.dirname, "../../../backend/prisma/seed/page-texts.json"), "utf8")) as Record<string, Record<string, string>>;
  const dictionaries = { en, om, am, ar, so, ti };
  const read = (node: unknown, key: string) => key.split(".").reduce<unknown>((current, part) => (current as Record<string, unknown> | undefined)?.[part], node);

  it("has every starting text at the place it is shown from (so the website can replace it), in all six languages", () => {
    expect(Object.keys(seeded).length).toBeGreaterThanOrEqual(30);
    for (const [key, value] of Object.entries(seeded)) {
      for (const [language, dictionary] of Object.entries(dictionaries)) {
        expect(typeof read(dictionary, key), `${language}: ${key}`).toBe("string");
        expect(typeof value[language], `${language}: ${key} in the seed`).toBe("string");
      }
    }
  });
});

describe("legal pages", () => {
  const texts = { "legal.terms.body": { en: "  ## Booking\n\nYou book with us.  ", am: "የአማርኛ ጽሑፍ" }, "legal.privacy.body": { en: "   " } };

  it("take the staff text in the visitor's language, or English, and are empty (null) while nobody wrote one", () => {
    expect(legalBody(texts, "terms", "am")).toBe("የአማርኛ ጽሑፍ");
    expect(legalBody(texts, "terms", "so")).toBe("## Booking\n\nYou book with us.");
    expect(legalBody(texts, "privacy", "en")).toBeNull();
    expect(legalBody(texts, "refunds", "en")).toBeNull();
    expect(legalBody({}, "terms", "en")).toBeNull();
  });

  it("make headings of the lines that start with ## and paragraphs of the rest, keeping line breaks inside a paragraph", () => {
    expect(legalBlocks("## Booking\n\nYou book with us.\nBy phone or in the office.\n\n\n## Payment\nBy bank transfer.\r\n\r\nLast line")).toEqual([
      { kind: "heading", text: "Booking" },
      { kind: "paragraph", text: "You book with us.\nBy phone or in the office." },
      { kind: "heading", text: "Payment" },
      { kind: "paragraph", text: "By bank transfer." },
      { kind: "paragraph", text: "Last line" },
    ]);
  });

  it("never reads anything as HTML, and treats a bare ## as text", () => {
    expect(legalBlocks("<script>alert(1)</script>\n##\n## ")).toEqual([{ kind: "paragraph", text: "<script>alert(1)</script>\n##\n##" }]);
    expect(legalBlocks("   \n\n")).toEqual([]);
  });
});
