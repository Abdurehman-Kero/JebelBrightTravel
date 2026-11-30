import { describe, expect, it } from "vitest";
import type { FaqEntry } from "./content";
import { faqItems } from "./faq";

const entry = (id: string, topic: FaqEntry["topic"], q: string, a: string, om?: { q: string; a: string }): FaqEntry => ({
  id,
  topic,
  question: { en: q, ...(om ? { om: om.q } : {}) },
  answer: { en: a, ...(om ? { om: om.a } : {}) },
});

const entries: FaqEntry[] = [
  entry("1", "general", "Why no prices?", "Prices change."),
  entry("2", "umrah", "Which documents?", "A passport.", { q: "Sanadoota maali?", a: "Paaspoortii." }),
  entry("3", "general", "How do I pay?", "After you accept."),
  entry("4", "hajj", "When can I register?", "Today."),
];
const builtIn = [{ q: "Built-in question?", a: "Built-in answer." }];

describe("faqItems", () => {
  it("shows the built-in questions only when the API could not be reached", () => {
    expect(faqItems(null, ["general"], "en", builtIn)).toBe(builtIn);
  });

  it("takes the questions of the topics asked for, in the order staff put them, topics in the order given", () => {
    expect(faqItems(entries, ["general"], "en", builtIn).map((item) => item.q)).toEqual(["Why no prices?", "How do I pay?"]);
    expect(faqItems(entries, ["general", "umrah"], "en", builtIn).map((item) => item.q)).toEqual(["Why no prices?", "How do I pay?", "Which documents?"]);
    expect(faqItems(entries, ["umrah", "general"], "en", builtIn).map((item) => item.q)).toEqual(["Which documents?", "Why no prices?", "How do I pay?"]);
  });

  it("answers in the visitor's language and falls back to English for a language with no text", () => {
    expect(faqItems(entries, ["umrah"], "om", builtIn)).toEqual([{ q: "Sanadoota maali?", a: "Paaspoortii." }]);
    expect(faqItems(entries, ["umrah"], "ar", builtIn)).toEqual([{ q: "Which documents?", a: "A passport." }]);
  });

  it("gives an empty list (not the built-in text) for a topic with no published question when the API did answer", () => {
    expect(faqItems(entries, ["tour"], "en", builtIn)).toEqual([]);
    expect(faqItems([], ["general"], "en", builtIn)).toEqual([]);
  });
});
