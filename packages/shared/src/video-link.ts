import type { VideoProvider, VideoShape } from './vocabulary.js';

// What a person pastes to add a video to the website (a trip video or a traveler story), and what is kept of it.
//
// The rule, the same for the API and the Staff Portal (this file has no dependency, so the portal's forms can use it):
//   - a YouTube video or a TikTok video that we can tell the id of is PLAYED on our own pages, loaded only when a visitor taps it;
//   - any other link (Instagram, Facebook, Telegram, Vimeo, a TikTok short link we could not look up, a YouTube channel...) is
//     ATTACHED: a card with our own cover picture that opens the link on its own website.
// Both kinds always keep the address, so every video can also be opened where it lives.

/**
 * A video address as kept in the database. `id` is the platform's own id and exists exactly when `provider` is `youtube` or
 * `tiktok` (the website builds the player address from it); a plain `link` has none. `url` is where the video lives.
 */
export interface VideoLink {
  provider: VideoProvider;
  id: string | null;
  url: string;
}

export const MAX_VIDEO_LINK_LENGTH = 500;

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const TIKTOK_ID = /^\d{8,25}$/;
const TIKTOK_USER = /^[A-Za-z0-9._]{1,64}$/;

/** The sites we call by name (the button says "Open on Instagram"); any other site is called by its address. */
const platforms: readonly (readonly [domain: string, name: string])[] = [
  ['youtube.com', 'YouTube'],
  ['youtu.be', 'YouTube'],
  ['youtube-nocookie.com', 'YouTube'],
  ['tiktok.com', 'TikTok'],
  ['facebook.com', 'Facebook'],
  ['fb.com', 'Facebook'],
  ['fb.watch', 'Facebook'],
  ['instagram.com', 'Instagram'],
  ['instagr.am', 'Instagram'],
  ['t.me', 'Telegram'],
  ['telegram.me', 'Telegram'],
  ['vimeo.com', 'Vimeo'],
  ['x.com', 'X'],
  ['twitter.com', 'X'],
  ['linkedin.com', 'LinkedIn'],
  ['snapchat.com', 'Snapchat'],
];

/** The name of the website an address belongs to: "TikTok", "Instagram"..., or the address itself (without "www.") for any other site. */
export function platformName(url: string): string {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
  for (const [domain, name] of platforms) if (host === domain || host.endsWith(`.${domain}`)) return name;
  return host.replace(/^www\./, '');
}

/** A web address from what was typed: "https://" is added when it is missing, "http" becomes "https". Null when it cannot be one we would link to. */
function toUrl(text: string): URL | null {
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (url.username !== '' || url.password !== '' || url.port !== '') return null; // no credentials, no odd ports
  const host = url.hostname.toLowerCase();
  // A real website name: dots between words, a last part with a letter in it (this refuses "localhost", "192.168.0.1" and "[::1]").
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) || !/[a-z]/.test(host.slice(host.lastIndexOf('.') + 1))) return null;
  url.protocol = 'https:';
  return url;
}

const withoutQuery = (url: URL) => `${url.origin}${url.pathname}`;
const asKept = (url: URL, keepQuery: boolean) => (keepQuery ? `${url.origin}${url.pathname}${url.search}` : withoutQuery(url));

function youtubeIdOf(url: URL, host: string): string | null {
  let id: string | null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null;
  else if (url.pathname === '/watch') id = url.searchParams.get('v');
  else id = /^\/(?:embed|shorts|live|v)\/([^/?#]+)/.exec(url.pathname)?.[1] ?? null;
  return id !== null && YOUTUBE_ID.test(id) ? id : null;
}

/**
 * The TikTok post in a TikTok address: `/@user/video/<id>` (or `/photo/`), or the embed forms that carry only the id. TikTok's own
 * short links lead to `/@/video/<id>` (an empty user name), so the user name may be empty.
 */
function tiktokPostOf(url: URL): { id: string; user: string | null; kind: 'video' | 'photo' } | null {
  const named = /^\/@([^/]*)\/(video|photo)\/(\d+)\/?$/.exec(url.pathname);
  if (named && (named[1] === '' || TIKTOK_USER.test(named[1]!)) && TIKTOK_ID.test(named[3]!)) return { id: named[3]!, user: named[1] || null, kind: named[2] as 'video' | 'photo' };
  const bare = /^\/(?:embed(?:\/v2)?|player\/v1|v|share\/video)\/(\d+)(?:\.html)?\/?$/.exec(url.pathname);
  if (bare && TIKTOK_ID.test(bare[1]!)) return { id: bare[1]!, user: null, kind: 'video' };
  return null;
}

const isTikTokHost = (host: string) => host === 'tiktok.com' || host.endsWith('.tiktok.com');

/**
 * Whether this address is one of TikTok's short share links (`vm.tiktok.com/...`, `vt.tiktok.com/...`, `tiktok.com/t/...`), which
 * are what the TikTok app copies. They do not contain the video id: the API follows them once, when the video is saved.
 */
export function isTikTokShortLink(url: string): boolean {
  try {
    const { hostname, pathname } = new URL(url);
    const host = hostname.toLowerCase();
    return host === 'vm.tiktok.com' || host === 'vt.tiktok.com' || (isTikTokHost(host) && /^\/t\/[A-Za-z0-9]+\/?$/.test(pathname));
  } catch {
    return false;
  }
}

/**
 * Reads whatever a person pastes: a YouTube link in any of its forms (watch, youtu.be, embed, shorts, live, or the bare 11-character
 * id), a TikTok video link (the full address or an embed address; a short share link is kept as a plain link until it is looked up),
 * or any other web address. Returns what to keep, or null when it is not a web address we can use (empty text, spaces, a
 * password in the address, an IP address, a made-up scheme such as `javascript:`...).
 */
export function parseVideoLink(input: string): VideoLink | null {
  const text = input.trim();
  if (text === '' || text.length > MAX_VIDEO_LINK_LENGTH || /\s/.test(text)) return null;
  if (YOUTUBE_ID.test(text)) return { provider: 'youtube', id: text, url: `https://www.youtube.com/watch?v=${text}` };

  const url = toUrl(text);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  const youtubeHost = host.replace(/^(www|m|music)\./, '');

  if (youtubeHost === 'youtu.be' || youtubeHost === 'youtube.com' || youtubeHost === 'youtube-nocookie.com') {
    const id = youtubeIdOf(url, youtubeHost);
    // A channel or a playlist is a link, not a video that can be played here.
    return id ? { provider: 'youtube', id, url: `https://www.youtube.com/watch?v=${id}` } : { provider: 'link', id: null, url: asKept(url, true) };
  }

  if (isTikTokHost(host)) {
    const post = tiktokPostOf(url);
    // The tracking parameters TikTok adds to shared links (`?_r=1&_t=...`) are dropped.
    if (post) return { provider: 'tiktok', id: post.id, url: `https://www.tiktok.com/@${post.user ?? '_'}/${post.kind}/${post.id}` };
    return { provider: 'link', id: null, url: asKept(url, false) };
  }

  return { provider: 'link', id: null, url: asKept(url, true) };
}

/**
 * The shape a pasted link most likely has, used to pre-select the choice staff make for a video: TikTok videos and YouTube Shorts are
 * upright; anything else is taken to be wide. Only a first guess: an upright video can also arrive as an ordinary YouTube address.
 */
export function likelyVideoShape(input: string): VideoShape {
  const link = parseVideoLink(input);
  if (!link) return 'wide';
  if (link.provider === 'tiktok' || isTikTokShortLink(link.url)) return 'phone';
  // The kept address of a YouTube video no longer says it was a Short, so what was typed is read.
  return link.provider === 'youtube' && /\/shorts\//.test(input) ? 'phone' : 'wide';
}
