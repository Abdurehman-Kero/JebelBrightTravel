import { Injectable, Logger } from '@nestjs/common';
import { isTikTokShortLink, parseVideoLink, type VideoLink } from '@jebel/shared';
import { isTikTokAddress } from './tiktok-cover.js';

const MAX_HOPS = 5;
const TIMEOUT_MS = 6000;
/** Said honestly to TikTok: this is a link check from our server, not a browser. */
const USER_AGENT = 'JebelBrightTravel-link-check/1.0';

/**
 * Looks up the video behind a TikTok short link. The TikTok app copies links like `https://vm.tiktok.com/ZM.../` or
 * `https://www.tiktok.com/t/ZT.../`, which do not contain the video id: TikTok answers them with a redirect to the real address
 * (`https://www.tiktok.com/@user/video/<id>`). It is asked once, when the video is saved, and only the redirect is read (no page is
 * downloaded). If the link is dead, leads to something that is not a video (a dead link leads to TikTok's home page), or TikTok does
 * not answer, the link is kept as it was: it still opens on TikTok, it just does not play on our pages.
 */
@Injectable()
export class VideoLinksService {
  private readonly logger = new Logger(VideoLinksService.name);

  async resolve(link: VideoLink): Promise<VideoLink> {
    if (link.provider !== 'link' || !isTikTokShortLink(link.url)) return link;
    let current = link.url;
    for (let hop = 0; hop < MAX_HOPS; hop += 1) {
      let response: Response;
      try {
        response = await fetch(current, { redirect: 'manual', headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch (error) {
        this.logger.warn(`Could not look up the TikTok link ${current}: ${error instanceof Error ? error.message : String(error)}`);
        return link;
      }
      await response.body?.cancel().catch(() => undefined);
      const location = response.headers.get('location');
      if (response.status < 300 || response.status >= 400 || !location) return link; // not a redirect: nothing more to learn
      let next: URL;
      try {
        next = new URL(location, current);
      } catch {
        return link;
      }
      if (!isTikTokAddress(next)) return link;
      const parsed = parseVideoLink(next.href);
      if (parsed?.provider === 'tiktok') return parsed;
      current = next.href;
    }
    return link;
  }
}
