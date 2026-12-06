// The shared parser has no dependency (it is the same rule as the API's), so the portal's forms can use it without sending zod to the browser.
import { isTikTokShortLink, likelyVideoShape, parseVideoLink, platformName } from "@jebel/shared/video-link";

/** The two shapes a video can have, in the order the form offers them (the API's list). */
export const videoShapes = ["phone", "wide"] as const;
export type VideoShape = (typeof videoShapes)[number];

/**
 * The shape the form shows and sends: what the person chose just now; otherwise what is saved, while the link is still the saved one;
 * otherwise what the link suggests (TikTok and YouTube Shorts are made upright).
 */
export function videoShapeOf(chosen: VideoShape | null, link: string, saved?: { url: string; shape: VideoShape } | null): VideoShape {
  if (chosen) return chosen;
  if (saved && link.trim() === saved.url) return saved.shape;
  return likelyVideoShape(link);
}

/** What the website will do with a pasted video link. */
export type LinkKind =
  /** Nothing typed yet. */
  | "empty"
  /** Not a web address we can use. */
  | "invalid"
  /** A YouTube video: plays on the website, and its cover picture is taken from YouTube. */
  | "youtube"
  /** A TikTok video: plays on the website, and its cover picture is taken from TikTok when it is saved (staff add one if that fails). */
  | "tiktok"
  /** A TikTok short link (what the app copies): looked up when saved, so it can play; if that fails it opens on TikTok. */
  | "tiktokShort"
  /** A YouTube or TikTok address that is not one video (a channel, a profile): opens there. */
  | "notVideo"
  /** Any other website: a card that opens it there. */
  | "other";

/** Which kind of link a person has pasted and the name of its website, so the form can say what will happen before anything is saved. */
export function linkKind(text: string): { kind: LinkKind; platform: string } {
  if (text.trim() === "") return { kind: "empty", platform: "" };
  const link = parseVideoLink(text);
  if (!link) return { kind: "invalid", platform: "" };
  const platform = platformName(link.url);
  if (link.provider === "youtube") return { kind: "youtube", platform };
  if (link.provider === "tiktok") return { kind: "tiktok", platform };
  if (isTikTokShortLink(link.url)) return { kind: "tiktokShort", platform };
  return { kind: platform === "YouTube" || platform === "TikTok" ? "notVideo" : "other", platform };
}
