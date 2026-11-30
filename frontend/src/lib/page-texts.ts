import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { pickText, type PageTexts } from "./content";

// The texts staff edit in the Staff Portal (Website > Page texts): the home page's About, "why us" and "how it works", the About page
// and the legal pages. The dictionaries hold the built-in wording (and it is what shows when the API cannot be reached); the database
// holds what staff wrote, under the same dotted key as the text has in the dictionary (`why.items.licensed.title`).

const readPath = (node: unknown, path: string[]): unknown => path.reduce<unknown>((current, part) => (current !== null && typeof current === "object" ? (current as Record<string, unknown>)[part] : undefined), node);

/** A copy of `node` with the text at `path` replaced; only the objects along the path are copied, the dictionary itself is never changed. */
function withText<T extends object>(node: T, path: string[], text: string): T {
  const [head, ...rest] = path;
  const current = (node as Record<string, unknown>)[head];
  return { ...node, [head]: rest.length === 0 ? text : withText(current as object, rest, text) };
}

/**
 * The dictionary with each text staff wrote put in its place, in the visitor's language (English where staff wrote none for that
 * language). A key that is not a text of this dictionary (a legal page's text, or a text this version of the site does not have) is
 * ignored here, and an empty text never replaces the built-in one.
 */
export function applyPageTexts(dictionary: Dictionary, texts: PageTexts, locale: Locale): Dictionary {
  let result = dictionary;
  for (const [key, value] of Object.entries(texts)) {
    const text = pickText(value, locale);
    const path = key.split(".");
    if (text.trim() === "" || typeof readPath(dictionary, path) !== "string") continue;
    result = withText(result, path, text);
  }
  return result;
}

export type LegalKind = "terms" | "privacy" | "refunds";
export type LegalBlock = { kind: "heading" | "paragraph"; text: string };

/** The text staff wrote for a legal page in the visitor's language, or null while there is none (the page then says it is being prepared). */
export function legalBody(texts: PageTexts, kind: LegalKind, locale: Locale): string | null {
  const value = texts[`legal.${kind}.body`];
  const body = value ? pickText(value, locale).trim() : "";
  return body === "" ? null : body;
}

/**
 * A legal text as blocks: a line that starts with "## " is a heading, a blank line ends a paragraph, a line break inside a paragraph
 * stays. Plain text on purpose: staff type it in a box and nothing they write is ever read as HTML.
 */
export function legalBlocks(body: string): LegalBlock[] {
  const blocks: LegalBlock[] = [];
  let lines: string[] = [];
  const flush = () => {
    if (lines.length > 0) blocks.push({ kind: "paragraph", text: lines.join("\n") });
    lines = [];
  };
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (line === "") flush();
    else if (line.startsWith("## ") && line.slice(3).trim() !== "") {
      flush();
      blocks.push({ kind: "heading", text: line.slice(3).trim() });
    } else lines.push(line);
  }
  flush();
  return blocks;
}
