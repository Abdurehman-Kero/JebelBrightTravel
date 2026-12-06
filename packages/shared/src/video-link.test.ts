import { describe, expect, it } from 'vitest';
import { isTikTokShortLink, likelyVideoShape, parseVideoLink, platformName } from './video-link.js';

const YT = 'YiCrPaeUESg';
const youtube = (id = YT) => ({ provider: 'youtube', id, url: `https://www.youtube.com/watch?v=${id}` });
const TT = '6718335390845095173';

describe('parseVideoLink: YouTube', () => {
  it('finds the video in every form of YouTube link people paste, and keeps one clean address', () => {
    for (const link of [
      YT,
      ` ${YT} `,
      `https://www.youtube.com/watch?v=${YT}`,
      `https://www.youtube.com/watch?feature=share&v=${YT}&t=30s`,
      `http://youtube.com/watch?v=${YT}`,
      `youtube.com/watch?v=${YT}`,
      `https://m.youtube.com/watch?v=${YT}`,
      `https://music.youtube.com/watch?v=${YT}`,
      `https://youtu.be/${YT}`,
      `https://youtu.be/${YT}?si=abc123`,
      `https://www.youtube.com/embed/${YT}`,
      `https://www.youtube-nocookie.com/embed/${YT}?rel=0`,
      `https://www.youtube.com/shorts/${YT}`,
      `https://www.youtube.com/live/${YT}?feature=share`,
    ]) {
      expect(parseVideoLink(link), link).toEqual(youtube());
    }
  });

  it('keeps ids with dashes and underscores', () => {
    expect(parseVideoLink('https://youtu.be/a-b_c-d_e-f')).toEqual(youtube('a-b_c-d_e-f'));
  });

  it('keeps a YouTube address that is not one video (a channel, a playlist, the home page, a broken id) as a plain link', () => {
    for (const link of ['https://www.youtube.com/', 'https://www.youtube.com/watch', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx', 'https://www.youtube.com/playlist?list=PLabc']) {
      const parsed = parseVideoLink(link);
      expect(parsed, link).toMatchObject({ provider: 'link', id: null });
      expect(platformName(parsed!.url), link).toBe('YouTube');
    }
  });

  it('does not take a look-alike address for YouTube', () => {
    for (const link of [`https://evil.example/watch?v=${YT}`, `https://youtube.com.evil.example/watch?v=${YT}`, `https://notyoutube.com/watch?v=${YT}`]) {
      expect(parseVideoLink(link), link).toMatchObject({ provider: 'link', id: null });
    }
  });
});

describe('parseVideoLink: TikTok', () => {
  it('finds the video in a TikTok address and keeps one clean address, without the tracking parameters', () => {
    for (const link of [
      `https://www.tiktok.com/@scout2015/video/${TT}`,
      `https://www.tiktok.com/@scout2015/video/${TT}?is_from_webapp=1&sender_device=pc&_r=1&_t=ZM-abc`,
      `https://m.tiktok.com/@scout2015/video/${TT}/`,
      `tiktok.com/@scout2015/video/${TT}`,
      `http://tiktok.com/@scout2015/video/${TT}`,
    ]) {
      expect(parseVideoLink(link), link).toEqual({ provider: 'tiktok', id: TT, url: `https://www.tiktok.com/@scout2015/video/${TT}` });
    }
    expect(parseVideoLink('https://www.tiktok.com/@jebel.bright_travel/video/7424320489146944814')).toMatchObject({ provider: 'tiktok', id: '7424320489146944814' });
  });

  it('reads the addresses TikTok short links lead to, including the one with an empty user name (seen on real links)', () => {
    expect(parseVideoLink('https://www.tiktok.com/@chargers/video/7424320489146944814?_r=1&_t=ZP-99HCgHoZjX4')).toEqual({ provider: 'tiktok', id: '7424320489146944814', url: 'https://www.tiktok.com/@chargers/video/7424320489146944814' });
    expect(parseVideoLink('https://www.tiktok.com/@/video/7180046031445429547?_r=1&_d=secCgYIASAHKAESPgo8vpA16hVXCCkjpRoqURZ8kzycPtFUBGbcqaxv3UBKcRj5QKE0BbYV0LpWUYqqjH')).toEqual({
      provider: 'tiktok',
      id: '7180046031445429547',
      url: 'https://www.tiktok.com/@_/video/7180046031445429547',
    });
    // What a dead short link leads to is the TikTok home page: not a video.
    expect(parseVideoLink('https://www.tiktok.com/?_r=1')).toEqual({ provider: 'link', id: null, url: 'https://www.tiktok.com/' });
  });

  it('plays a TikTok photo post too, and the embed addresses that carry only the id', () => {
    expect(parseVideoLink(`https://www.tiktok.com/@scout2015/photo/${TT}`)).toEqual({ provider: 'tiktok', id: TT, url: `https://www.tiktok.com/@scout2015/photo/${TT}` });
    for (const link of [`https://www.tiktok.com/embed/v2/${TT}`, `https://www.tiktok.com/embed/${TT}`, `https://www.tiktok.com/player/v1/${TT}?autoplay=1`, `https://m.tiktok.com/v/${TT}.html`]) {
      expect(parseVideoLink(link), link).toEqual({ provider: 'tiktok', id: TT, url: `https://www.tiktok.com/@_/video/${TT}` });
    }
  });

  it('keeps a TikTok short share link (what the app copies) as a link to look up, without its tracking parameters', () => {
    for (const link of ['https://vm.tiktok.com/ZMabc123/', 'https://vt.tiktok.com/ZSabc123/?x=1', 'https://www.tiktok.com/t/ZTabc123/', 'vm.tiktok.com/ZMabc123']) {
      const parsed = parseVideoLink(link);
      expect(parsed, link).toMatchObject({ provider: 'link', id: null });
      expect(isTikTokShortLink(parsed!.url), link).toBe(true);
      expect(parsed!.url, link).not.toContain('?');
    }
    expect(isTikTokShortLink(`https://www.tiktok.com/@scout2015/video/${TT}`)).toBe(false);
    expect(isTikTokShortLink('https://www.tiktok.com/@scout2015')).toBe(false);
    expect(isTikTokShortLink('https://evil.example/t/ZTabc123/')).toBe(false);
    expect(isTikTokShortLink('not a url')).toBe(false);
  });

  it('keeps a TikTok profile or any other TikTok page as a plain link', () => {
    expect(parseVideoLink('https://www.tiktok.com/@jebelbright?lang=en')).toEqual({ provider: 'link', id: null, url: 'https://www.tiktok.com/@jebelbright' });
    expect(parseVideoLink('https://www.tiktok.com/@a/video/123')).toMatchObject({ provider: 'link', id: null }); // too short to be a post id
  });

  it('does not take a look-alike address for TikTok', () => {
    for (const link of [`https://tiktok.com.evil.example/@a/video/${TT}`, `https://nottiktok.com/@a/video/${TT}`]) {
      expect(parseVideoLink(link), link).toMatchObject({ provider: 'link', id: null });
    }
  });
});

describe('parseVideoLink: any other website', () => {
  it('keeps the address of any other site as a link, with its parameters (they often carry the video), and upgrades http', () => {
    expect(parseVideoLink('https://www.instagram.com/reel/C1a2B3c4D5e/')).toEqual({ provider: 'link', id: null, url: 'https://www.instagram.com/reel/C1a2B3c4D5e/' });
    expect(parseVideoLink('https://www.facebook.com/watch/?v=123456789')).toEqual({ provider: 'link', id: null, url: 'https://www.facebook.com/watch/?v=123456789' });
    expect(parseVideoLink('http://vimeo.com/76979871')).toEqual({ provider: 'link', id: null, url: 'https://vimeo.com/76979871' });
    expect(parseVideoLink('t.me/jebelbright/42')).toEqual({ provider: 'link', id: null, url: 'https://t.me/jebelbright/42' });
    expect(parseVideoLink('https://example.com/page#section')).toEqual({ provider: 'link', id: null, url: 'https://example.com/page' });
  });

  it('refuses what is not a web address we should link to', () => {
    const long = `https://example.com/${'a'.repeat(500)}`;
    for (const text of [
      '',
      '   ',
      'hello',
      'hello world.com',
      'javascript:alert(1)',
      'data:text/html,<b>x</b>',
      'ftp://example.com/video.mp4',
      'https://user:secret@example.com/v',
      'https://example.com:8443/v',
      'https://localhost/v',
      'https://192.168.0.10/v',
      'https://[::1]/v',
      `YiCrPaeUESgX`,
      long,
    ]) {
      expect(parseVideoLink(text), text.slice(0, 40)).toBeNull();
    }
  });

  it('gives the same answer for an address it already cleaned (saving a video again changes nothing)', () => {
    for (const link of [YT, `https://youtu.be/${YT}`, `https://www.tiktok.com/@scout2015/video/${TT}?_r=1`, `https://www.tiktok.com/embed/v2/${TT}`, 'https://vm.tiktok.com/ZMabc123/', 'https://www.facebook.com/watch/?v=123', 'https://www.youtube.com/@jebel']) {
      const once = parseVideoLink(link)!;
      expect(parseVideoLink(once.url), link).toEqual(once);
    }
  });
});

describe('platformName', () => {
  it('names the sites people use, whatever the sub-domain', () => {
    const cases: [string, string][] = [
      ['https://www.youtube.com/watch?v=x', 'YouTube'],
      ['https://youtu.be/x', 'YouTube'],
      ['https://vm.tiktok.com/ZM1/', 'TikTok'],
      ['https://www.tiktok.com/@a', 'TikTok'],
      ['https://m.facebook.com/x', 'Facebook'],
      ['https://fb.watch/abc/', 'Facebook'],
      ['https://www.instagram.com/reel/x/', 'Instagram'],
      ['https://t.me/x', 'Telegram'],
      ['https://vimeo.com/1', 'Vimeo'],
      ['https://x.com/a/status/1', 'X'],
    ];
    for (const [url, name] of cases) expect(platformName(url), url).toBe(name);
  });

  it('calls any other site by its address, without www, and does not mistake a look-alike for a known site', () => {
    expect(platformName('https://www.example.com/page')).toBe('example.com');
    expect(platformName('https://videos.my-agency.et/a')).toBe('videos.my-agency.et');
    expect(platformName('https://tiktok.com.evil.example/a')).toBe('tiktok.com.evil.example');
    expect(platformName('https://nottiktok.com/a')).toBe('nottiktok.com');
    expect(platformName('not a url')).toBe('');
  });
});

describe('likelyVideoShape', () => {
  it('takes TikTok videos and YouTube Shorts to be upright, and everything else to be wide', () => {
    for (const link of [`https://www.youtube.com/shorts/${YT}?si=abc`, `youtube.com/shorts/${YT}`, `https://www.tiktok.com/@jebel/video/${TT}`, 'https://vm.tiktok.com/ZMabc123/']) expect(likelyVideoShape(link), link).toBe('phone');
    for (const link of [`https://www.youtube.com/watch?v=${YT}`, `https://youtu.be/${YT}`, YT, 'https://www.instagram.com/reel/abc/', 'not a link', '']) expect(likelyVideoShape(link), link).toBe('wide');
  });
});
