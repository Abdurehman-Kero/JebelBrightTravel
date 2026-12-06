import { platformName, type VideoLink, type VideoProvider, type VideoShape } from '@jebel/shared';

/**
 * A video as the Staff Portal and the website read it: where it lives (`url`), how it plays (`provider`, and the platform's `id`
 * when the website can play it: YouTube and TikTok), the shape it was made in, and the name of its website for the "Open on ..." button.
 */
export interface VideoDto {
  provider: VideoProvider;
  id: string | null;
  url: string;
  shape: VideoShape;
  platform: string;
}

/** The video of a row, or null for a row without one (a traveler story can have none). */
export const videoDto = (provider: VideoProvider | null, id: string | null, url: string | null, shape: VideoShape): VideoDto | null =>
  provider !== null && url !== null ? { provider, id, url, shape, platform: platformName(url) } : null;

/** The shape of a new video when none is said: TikTok videos are upright. */
export const defaultShape = (link: VideoLink | null): VideoShape => (link?.provider === 'tiktok' ? 'phone' : 'wide');

/** Whether a saved video is the same one as `link` (then its cover, saved for it, still fits). */
export const sameVideo = (saved: { provider: VideoProvider | null; id: string | null; url: string | null } | null, link: VideoLink | null): boolean =>
  saved === null || saved.provider === null ? link === null : link !== null && saved.provider === link.provider && saved.id === link.id && saved.url === link.url;
