import type { Locale } from "@/i18n/config";
import { pickText, type FaqEntry, type FaqTopic } from "./content";

/** A question and its answer in one language, as the accordions show them. */
export type FaqItem = { q: string; a: string };

/**
 * The questions to show for one or more topics, in the visitor's language (English where a language has no text yet), in the
 * order staff put them (topics in the order given). `entries` is what the API said; when it is `null` (the API could not be
 * reached) the page's own built-in questions (`builtIn`, from the dictionaries) are shown instead. When the API answered, a topic
 * with no published question gives an empty list and the page leaves that section out.
 */
export function faqItems(entries: FaqEntry[] | null, topics: readonly FaqTopic[], locale: Locale, builtIn: FaqItem[]): FaqItem[] {
  if (entries === null) return builtIn;
  return topics.flatMap((topic) => entries.filter((entry) => entry.topic === topic).map((entry) => ({ q: pickText(entry.question, locale), a: pickText(entry.answer, locale) })));
}
