import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Every picture of the site is a file in the project, so nothing breaks when another website changes or disappears.
// (The videos themselves are YouTube players that load only when played; they are not pictures.)
const root = join(import.meta.dirname, "..", "..");
const source = join(root, "src");

function filesUnder(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}
const codeFiles = filesUnder(source).filter((file) => /\.(ts|tsx|css)$/.test(file) && !file.endsWith(".test.ts"));

describe("pictures stay in the project", () => {
  it("never loads a picture from another website", () => {
    const outside = /i\.ytimg\.com|img\.youtube\.com|images\.unsplash\.com|upload\.wikimedia\.org|url\(\s*['"]?https?:/;
    const offenders = codeFiles.filter((file) => outside.test(readFileSync(file, "utf8"))).map((file) => file.slice(root.length + 1));
    expect(offenders).toEqual([]);
  });

  it("has no allowed remote picture hosts in the Next.js settings", () => {
    expect(readFileSync(join(root, "next.config.ts"), "utf8")).not.toMatch(/^\s*remotePatterns\s*:/m);
  });

  it("shows every uploaded picture from the site's own address, never from the API's or another site's", () => {
    // Pictures that staff upload are stored by the API and reached at /media/<key> on this site (a rewrite), so next/image
    // treats them as local files; the data layer must only ever hand out that kind of address.
    const content = readFileSync(join(source, "lib", "content.ts"), "utf8");
    expect(content).toContain("pic(");
    expect(readFileSync(join(root, "next.config.ts"), "utf8")).toMatch(/source:\s*"\/media\/:key"/);
    expect(content).not.toMatch(/https?:\/\/[a-z]/i);
  });

  it("never asks next/image for a blur placeholder (uploaded pictures have no blurDataURL, and that makes the page throw)", () => {
    // Only a static import carries a blur picture; staff-uploaded photos are { src, width, height }, and next/image throws when
    // placeholder="blur" meets one (the gallery viewer once showed "Something went wrong" on every photo because of it).
    const offenders = codeFiles.filter((file) => /placeholder\s*=\s*["{]\s*["']?blur/.test(readFileSync(file, "utf8"))).map((file) => file.slice(root.length + 1));
    expect(offenders).toEqual([]);
  });
});
