import { describe, expect, it } from "vitest";
import { linkKind, videoShapeOf } from "./video-link-kind";

describe("linkKind", () => {
  it("knows nothing has been typed, and what is not a link", () => {
    expect(linkKind("")).toEqual({ kind: "empty", platform: "" });
    expect(linkKind("   ")).toEqual({ kind: "empty", platform: "" });
    for (const text of ["hello", "javascript:alert(1)", "https://localhost/v", "two words.com"]) expect(linkKind(text).kind, text).toBe("invalid");
  });

  it("recognises a YouTube video in the forms people paste, and a TikTok video", () => {
    for (const text of ["YiCrPaeUESg", "https://youtu.be/YiCrPaeUESg?si=x", "https://www.youtube.com/watch?v=YiCrPaeUESg", "m.youtube.com/shorts/YiCrPaeUESg"]) expect(linkKind(text), text).toEqual({ kind: "youtube", platform: "YouTube" });
    expect(linkKind("https://www.tiktok.com/@scout2015/video/6718335390845095173?_r=1")).toEqual({ kind: "tiktok", platform: "TikTok" });
    expect(linkKind("https://www.tiktok.com/@/video/7180046031445429547")).toEqual({ kind: "tiktok", platform: "TikTok" });
  });

  it("tells a TikTok short link (what the phone app copies) from a plain TikTok page", () => {
    for (const text of ["https://vm.tiktok.com/ZMabc123/", "https://vt.tiktok.com/ZSabc123/", "https://www.tiktok.com/t/ZTabc123/"]) expect(linkKind(text), text).toEqual({ kind: "tiktokShort", platform: "TikTok" });
    expect(linkKind("https://www.tiktok.com/@jebelbright")).toEqual({ kind: "notVideo", platform: "TikTok" });
  });

  it("says a YouTube address that is not one video only opens there, and names any other website", () => {
    expect(linkKind("https://www.youtube.com/@jebelbright")).toEqual({ kind: "notVideo", platform: "YouTube" });
    expect(linkKind("https://www.instagram.com/reel/abc/")).toEqual({ kind: "other", platform: "Instagram" });
    expect(linkKind("https://www.facebook.com/watch/?v=123")).toEqual({ kind: "other", platform: "Facebook" });
    expect(linkKind("https://example.com/film")).toEqual({ kind: "other", platform: "example.com" });
  });
});

describe("videoShapeOf", () => {
  const saved = { url: "https://www.youtube.com/watch?v=YiCrPaeUESg", shape: "phone" } as const;

  it("suggests the shape from the link: TikTok and YouTube Shorts are upright", () => {
    expect(videoShapeOf(null, "")).toBe("wide");
    expect(videoShapeOf(null, "https://youtu.be/YiCrPaeUESg")).toBe("wide");
    expect(videoShapeOf(null, "https://www.youtube.com/shorts/YiCrPaeUESg")).toBe("phone");
    expect(videoShapeOf(null, "https://vm.tiktok.com/ZMabc123/")).toBe("phone");
  });

  it("keeps what is saved until the link changes, and what the person chose in any case", () => {
    expect(videoShapeOf(null, saved.url, saved)).toBe("phone");
    expect(videoShapeOf(null, "https://youtu.be/dQw4w9WgXcQ", saved)).toBe("wide");
    expect(videoShapeOf("wide", saved.url, saved)).toBe("wide");
    expect(videoShapeOf("phone", "https://example.com/film")).toBe("phone");
  });
});
