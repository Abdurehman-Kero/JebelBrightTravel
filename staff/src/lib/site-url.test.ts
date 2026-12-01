import { describe, expect, it } from "vitest";
import { pickSiteUrl } from "./site-url";

describe("pickSiteUrl", () => {
  it("uses the address the API knows, even when the portal's own setting still holds an old one", () => {
    expect(pickSiteUrl("https://jebelbright.nilepixel.et", "https://jebel-site.vercel.app")).toBe("https://jebelbright.nilepixel.et");
  });

  it("drops a trailing slash", () => {
    expect(pickSiteUrl("https://jebelbright.nilepixel.et/", undefined)).toBe("https://jebelbright.nilepixel.et");
    expect(pickSiteUrl(null, "https://example.test///")).toBe("https://example.test");
  });

  it("falls back to the portal's own setting when the API did not answer or has only the developer's default", () => {
    expect(pickSiteUrl(null, "https://jebelbright.nilepixel.et")).toBe("https://jebelbright.nilepixel.et");
    expect(pickSiteUrl("http://localhost:3000", "https://jebelbright.nilepixel.et")).toBe("https://jebelbright.nilepixel.et");
    expect(pickSiteUrl("", "https://jebelbright.nilepixel.et")).toBe("https://jebelbright.nilepixel.et");
  });

  it("keeps the developer's address on a developer's machine, where both are local", () => {
    expect(pickSiteUrl("http://localhost:3000", undefined)).toBe("http://localhost:3000");
    expect(pickSiteUrl(undefined, undefined)).toBe("http://localhost:3000");
  });
});
