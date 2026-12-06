import { describe, expect, it } from "vitest";
import { isFatalError } from "./useTikTokPlayer";

describe("isFatalError", () => {
  it("gives up on a video that is gone, cannot play, or that TikTok will not serve (2005: too many requests from this website)", () => {
    for (const code of [1001, 2001, 2005, 3001]) expect(isFatalError(code), String(code)).toBe(true);
  });

  it("keeps the player when only autoplay was refused, or the code says nothing", () => {
    expect(isFatalError(3002)).toBe(false);
    expect(isFatalError(undefined)).toBe(false);
  });
});
