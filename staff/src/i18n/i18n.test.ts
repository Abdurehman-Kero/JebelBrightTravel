import { describe, expect, it } from "vitest";
import { am } from "./dictionaries/am";
import { ar } from "./dictionaries/ar";
import { en } from "./dictionaries/en";
import { om } from "./dictionaries/om";

type Tree = { [key: string]: string | Tree };

/** Every text in a dictionary as "path.to.key" -> text. */
function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((out, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? { ...out, [path]: value } : { ...out, ...flatten(value, path) };
  }, {});
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const source = flatten(en as Tree);

describe.each([
  ["om", om],
  ["am", am],
  ["ar", ar],
])("%s dictionary", (_name, dictionary) => {
  const texts = flatten(dictionary as Tree);

  it("has exactly the English keys", () => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(source).sort());
  });

  it("uses the same {placeholders} as English in every text", () => {
    const mismatched = Object.keys(source).filter((key) => JSON.stringify(placeholders(texts[key] ?? "")) !== JSON.stringify(placeholders(source[key])));
    expect(mismatched).toEqual([]);
  });

  it("has no empty texts", () => {
    expect(Object.entries(texts).filter(([, text]) => text.trim() === "")).toEqual([]);
  });
});
