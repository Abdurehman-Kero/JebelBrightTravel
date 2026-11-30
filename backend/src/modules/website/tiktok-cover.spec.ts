import { COVER_USER_AGENT, fetchTikTokPage, isTikTokAddress, isTikTokCoverAddress, tiktokCoverAddresses } from './tiktok-cover.js';

const ID = '6718335390845095173';
const COVER = 'https://p16-common-sign.tiktokcdn.com/tos-maliva-p-0068/2367c7d45cf54a1397abd0e72bf22eac~tplv-tiktokx-origin.image?dr=14575&x-expires=1796126400&x-signature=abc%3D&t=4d5b0474';
const ORIGIN = 'https://p19-common-sign.tiktokcdn-us.com/tos-useast5-p-0068/8ac0190d8ad54535bf823ed5f3202b6b~tplv-tiktokx-origin.image?x-signature=def';

/** A video page as TikTok serves it (cut down to what matters): the rest of the page and other data blocks around the one we read. */
const page = (state: unknown, attributes = 'type="application/json"') =>
  `<!doctype html><html><head><script id="tiktok-environment">{"a":1}</script><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" ${attributes}>${JSON.stringify(state)}</script></head><body>…</body></html>`;
const detail = (id: string, video: Record<string, unknown>) => ({ __DEFAULT_SCOPE__: { 'webapp.app-context': {}, 'webapp.video-detail': { statusCode: 0, itemInfo: { itemStruct: { id, video } } } } });

describe('tiktokCoverAddresses', () => {
  it('reads the cover and the original cover from the data of the video page, the bigger one first', () => {
    expect(tiktokCoverAddresses(page(detail(ID, { cover: COVER, originCover: ORIGIN, dynamicCover: 'https://p16.tiktokcdn.com/x.webp' })), ID)).toEqual([COVER, ORIGIN]);
  });

  it('works with the data block written in either attribute order, and with only one of the two pictures', () => {
    const html = `<script type="application/json" id="__UNIVERSAL_DATA_FOR_REHYDRATION__">${JSON.stringify(detail(ID, { originCover: ORIGIN }))}</script>`;
    expect(tiktokCoverAddresses(html, ID)).toEqual([ORIGIN]);
  });

  it('gives nothing for a page about another video, a page without the data, broken data, or a video without a cover', () => {
    expect(tiktokCoverAddresses(page(detail('7424320489146944814', { cover: COVER })), ID)).toEqual([]);
    expect(tiktokCoverAddresses('<html>a captcha page</html>', ID)).toEqual([]);
    expect(tiktokCoverAddresses('<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">{not json', ID)).toEqual([]);
    expect(tiktokCoverAddresses('<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="x">{"a":1}', ID)).toEqual([]); // never closed
    expect(tiktokCoverAddresses(page({ __DEFAULT_SCOPE__: { 'webapp.video-detail': { statusCode: 10204 } } }), ID)).toEqual([]);
    expect(tiktokCoverAddresses(page(detail(ID, {})), ID)).toEqual([]);
  });

  it('drops an address that is not on TikTok\'s picture servers, whatever the page says', () => {
    const evil = ['http://p16.tiktokcdn.com/a.jpg', 'https://tiktokcdn.com.example.org/a.jpg', 'https://eviltiktokcdn.com/a.jpg', 'https://user:pw@p16.tiktokcdn.com/a.jpg', 'https://127.0.0.1/a.jpg', 'javascript:alert(1)', 42];
    for (const address of evil) expect(tiktokCoverAddresses(page(detail(ID, { cover: address })), ID), String(address)).toEqual([]);
    expect(tiktokCoverAddresses(page(detail(ID, { cover: evil[1], originCover: ORIGIN })), ID)).toEqual([ORIGIN]);
  });
});

describe('addresses', () => {
  it('accepts https addresses on TikTok\'s picture servers and its own site, and nothing that only looks like them', () => {
    for (const address of [COVER, ORIGIN, 'https://tiktokv.com/a.jpg', 'https://p16-sign-va.tiktokcdn-eu.com/a.jpg']) expect(isTikTokCoverAddress(address), address).toBe(true);
    for (const address of ['https://example.com/a.jpg', 'https://tiktokcdn.org/a.jpg', 'ftp://p16.tiktokcdn.com/a.jpg', '', 'not a url']) expect(isTikTokCoverAddress(address), address).toBe(false);
    expect(isTikTokAddress(new URL('https://www.tiktok.com/@a/video/1'))).toBe(true);
    expect(isTikTokAddress(new URL('https://tiktok.com/@a/video/1'))).toBe(true);
    for (const address of ['http://www.tiktok.com/', 'https://tiktok.com.example.org/', 'https://nottiktok.com/', 'https://www.tiktokcdn.com/a.jpg']) expect(isTikTokAddress(new URL(address)), address).toBe(false);
  });
});

describe('fetchTikTokPage', () => {
  afterEach(() => vi.unstubAllGlobals());
  const answers = (...responses: (Response | Error)[]) => {
    const fetchMock = vi.fn(async () => {
      const next = responses.shift();
      if (!next) throw new Error('asked more often than expected');
      if (next instanceof Error) throw next;
      return next;
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };
  const html = (text = '<html>ok</html>') => new Response(text, { status: 200, headers: { 'content-type': 'text/html' } });

  it('asks for the page once, saying honestly who asks, and returns its text', async () => {
    const fetchMock = answers(html('<html>the page</html>'));
    expect(await fetchTikTokPage('https://www.tiktok.com/@scout2015/video/' + ID)).toBe('<html>the page</html>');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL, { redirect: string; headers: Record<string, string> }];
    expect(String(url)).toBe('https://www.tiktok.com/@scout2015/video/' + ID);
    expect(init.redirect).toBe('manual'); // never followed by fetch itself
    expect(init.headers['user-agent']).toBe(COVER_USER_AGENT);
    expect(COVER_USER_AGENT).toMatch(/^JebelBrightTravel/); // not a browser, not a link-preview crawler
  });

  it('follows a redirect inside TikTok, but never one that leads anywhere else', async () => {
    const inside = answers(new Response(null, { status: 302, headers: { location: '/@scout2015/video/' + ID } }), html('<html>moved</html>'));
    expect(await fetchTikTokPage('https://www.tiktok.com/@_/video/' + ID)).toBe('<html>moved</html>');
    expect(inside).toHaveBeenCalledTimes(2);
    const outside = answers(new Response(null, { status: 302, headers: { location: 'https://example.com/steal' } }));
    expect(await fetchTikTokPage('https://www.tiktok.com/@a/video/' + ID)).toBeNull();
    expect(outside).toHaveBeenCalledTimes(1); // example.com was never asked
  });

  it('gives up on an endless redirect, an error answer, a page that is too big and an address that is not TikTok\'s (without asking)', async () => {
    const loop = () => new Response(null, { status: 302, headers: { location: 'https://www.tiktok.com/again' } });
    const looping = answers(loop(), loop(), loop(), loop(), loop());
    expect(await fetchTikTokPage('https://www.tiktok.com/a')).toBeNull();
    expect(looping.mock.calls.length).toBeLessThanOrEqual(4);
    answers(new Response('gone', { status: 404 }));
    expect(await fetchTikTokPage('https://www.tiktok.com/a')).toBeNull();
    answers(html('x'.repeat(5_000_001)));
    expect(await fetchTikTokPage('https://www.tiktok.com/a')).toBeNull();
    const never = answers();
    for (const address of ['https://example.com/a', 'http://www.tiktok.com/a', 'not a url']) expect(await fetchTikTokPage(address), address).toBeNull();
    expect(never).not.toHaveBeenCalled();
  });
});
