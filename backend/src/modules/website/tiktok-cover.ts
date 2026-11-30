// The cover picture of a TikTok video. TikTok's oEmbed gives no picture and its link-preview tags are only shown to preview crawlers,
// but the video's own public page carries the video's details (including its cover) as data, also for a client that says honestly who
// it is. So, once, when a staff member adds a TikTok video, the API reads that page the way any visitor's browser would, takes the
// cover's address from the data, downloads the picture and keeps it in our own storage (the website never asks TikTok for a picture).
// Best effort: TikTok may change its page or refuse, and then the video simply has no cover until staff add one.

/** Said honestly to TikTok: this is a lookup from our server, not a browser and not a link-preview crawler. */
export const COVER_USER_AGENT = 'JebelBrightTravel-cover-fetch/1.0 (a video the agency added)';

/** The web addresses of TikTok's own picture servers. A cover is only ever downloaded from one of these. */
const COVER_HOSTS = ['tiktokcdn.com', 'tiktokcdn-us.com', 'tiktokcdn-eu.com', 'tiktokv.com', 'tiktokv.us'];

const MAX_HOPS = 3;
const PAGE_TIMEOUT_MS = 8000;
const MAX_PAGE_CHARS = 5_000_000;

/** Whether an address is on TikTok's own website (https only), so the server never follows a link anywhere else. */
export const isTikTokAddress = (url: URL): boolean => url.protocol === 'https:' && (url.hostname === 'tiktok.com' || url.hostname.endsWith('.tiktok.com'));

/** Whether a cover address is an https address on one of TikTok's picture servers (a look-alike such as `tiktokcdn.com.example.org` is not). */
export function isTikTokCoverAddress(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return url.protocol === 'https:' && url.username === '' && url.password === '' && COVER_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}

/**
 * The addresses of a video's cover pictures, best first, from the data of its public page (`cover`: 720 x 1280, `originCover`:
 * 540 x 960 in the pages seen). Empty when the page has no such data, when the data is about another video than `id`, or when an
 * address is not on TikTok's picture servers.
 */
export function tiktokCoverAddresses(html: string, id: string): string[] {
  const marker = html.indexOf('id="__UNIVERSAL_DATA_FOR_REHYDRATION__"');
  if (marker < 0) return [];
  const start = html.indexOf('>', marker);
  const end = start < 0 ? -1 : html.indexOf('</script>', start);
  if (end < 0) return [];
  let data: unknown;
  try {
    data = JSON.parse(html.slice(start + 1, end));
  } catch {
    return [];
  }
  const detail = (data as { __DEFAULT_SCOPE__?: Record<string, { itemInfo?: { itemStruct?: { id?: unknown; video?: Record<string, unknown> } } }> } | null)?.__DEFAULT_SCOPE__?.['webapp.video-detail'];
  const item = detail?.itemInfo?.itemStruct;
  if (!item || String(item.id) !== id) return [];
  return [...new Set([item.video?.cover, item.video?.originCover].filter(isTikTokCoverAddress))];
}

/** The text of a TikTok video's page, or null when TikTok does not answer with a page. Redirects are followed only inside TikTok. */
export async function fetchTikTokPage(address: string): Promise<string | null> {
  let current = address;
  for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
    let url: URL;
    try {
      url = new URL(current);
    } catch {
      return null;
    }
    if (!isTikTokAddress(url)) return null;
    const response = await fetch(url, { redirect: 'manual', headers: { 'user-agent': COVER_USER_AGENT, accept: 'text/html', 'accept-language': 'en' }, signal: AbortSignal.timeout(PAGE_TIMEOUT_MS) });
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel().catch(() => undefined);
      current = new URL(location, url).href;
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return null;
    }
    const text = await response.text();
    return text.length > MAX_PAGE_CHARS ? null : text;
  }
  return null;
}
