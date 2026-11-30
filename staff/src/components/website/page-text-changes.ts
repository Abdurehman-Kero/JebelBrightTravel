import { cleanTexts, type Texts } from "./types";

/** The same text for comparing: without empty languages (an empty language and a missing one mean the same). */
const same = (a: Texts | null | undefined, b: Texts | null | undefined) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (texts: Texts | null | undefined) => Object.entries(cleanTexts((texts ?? {}) as Texts)).sort(([x], [y]) => x.localeCompare(y));

/**
 * What a group's form has to save: the fields whose text is no longer what was saved, each with the text to send (empty languages
 * left out). `values` holds what is in the boxes, `saved` what the API has (`null`: nothing saved yet).
 */
export function changedTexts(keys: readonly string[], values: Record<string, Texts>, saved: Record<string, Texts | null>): { key: string; value: Texts }[] {
  return keys.flatMap((key) => (same(values[key], saved[key]) ? [] : [{ key, value: cleanTexts(values[key] ?? ({} as Texts)) }]));
}

/** The fields that need English wording and have none (a legal page may be left empty: it then says it is being prepared). */
export function missingEnglish(keys: readonly string[], values: Record<string, Texts>, optional: boolean): string[] {
  return optional ? [] : keys.filter((key) => (values[key]?.en ?? "").trim() === "");
}
