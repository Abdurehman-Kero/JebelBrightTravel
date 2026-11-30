import { platformName, type VideoLink, type VideoProvider } from '@jebel/shared';

/**
 * A video as the Staff Portal and the website read it: where it lives (`url`), how it plays (`provider`, and the platform's `id`
 * when the website can play it: YouTube and TikTok), and the name of its website for the "Open on ..." button.
 */
export interface VideoDto {
  provider: VideoProvider;
  id: string | null;
  url: string;
  platform: string;
}

/** The video of a row, or null for a row without one (a traveler story can have none). */
export const videoDto = (provider: VideoProvider | null, id: string | null, url: string | null): VideoDto | null =>
  provider !== null && url !== null ? { provider, id, url, platform: platformName(url) } : null;

/** Whether a saved video is the same one as `link` (then its cover, saved for it, still fits). */
export const sameVideo = (saved: { provider: VideoProvider | null; id: string | null; url: string | null } | null, link: VideoLink | null): boolean =>
  saved === null || saved.provider === null ? link === null : link !== null && saved.provider === link.provider && saved.id === link.id && saved.url === link.url;
