import { parseVideoLink, type VideoLink } from '@jebel/shared';
import { VideoLinksService } from './video-links.service.js';

const short = (text: string) => parseVideoLink(text)!;
const redirect = (to: string, status = 302) => new Response(null, { status, headers: { location: to } });
const page = () => new Response('<html></html>', { status: 200 });

describe('VideoLinksService', () => {
  const service = new VideoLinksService();
  afterEach(() => vi.unstubAllGlobals());

  /** Answers each request with the next response of the list; remembers what was asked. */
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

  it('turns a TikTok short link into the video it leads to, reading only the redirect (seen on real links)', async () => {
    const fetchMock = answers(redirect('https://www.tiktok.com/@chargers/video/7424320489146944814?_r=1&_t=ZP-99HCgHoZjX4', 301));
    const result = await service.resolve(short('https://www.tiktok.com/t/ZP8vpwFEM/'));
    expect(result).toEqual({ provider: 'tiktok', id: '7424320489146944814', url: 'https://www.tiktok.com/@chargers/video/7424320489146944814' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, { redirect: string; headers: Record<string, string> }];
    expect(url).toBe('https://www.tiktok.com/t/ZP8vpwFEM/');
    expect(init.redirect).toBe('manual'); // never followed automatically
    expect(init.headers['user-agent']).toMatch(/JebelBrightTravel/);
  });

  it('copes with the empty user name TikTok puts in some short links, and with a chain of redirects', async () => {
    answers(redirect('https://vt.tiktok.com/ZSother/'), redirect('https://www.tiktok.com/@/video/7180046031445429547?_r=1&_d=secCgYIASAH'));
    expect(await service.resolve(short('https://vt.tiktok.com/ZSh2X7n2y/'))).toEqual({ provider: 'tiktok', id: '7180046031445429547', url: 'https://www.tiktok.com/@_/video/7180046031445429547' });
  });

  it('keeps the link as it was when it is dead (it leads to the TikTok home page), when TikTok does not redirect, or when it does not answer', async () => {
    const link = short('https://vm.tiktok.com/ZML9MrEa6/');
    answers(redirect('https://www.tiktok.com/?_r=1'), page()); // the home page answers 200: nothing more to learn
    expect(await service.resolve(link)).toBe(link);
    answers(page());
    expect(await service.resolve(link)).toBe(link);
    answers(new Error('connection refused'));
    expect(await service.resolve(link)).toBe(link);
    answers(redirect('https://'));
    expect(await service.resolve(link)).toBe(link);
  });

  it('never follows a redirect that leaves TikTok, and stops after a few hops', async () => {
    const link = short('https://vm.tiktok.com/ZMabc/');
    const away = answers(redirect('https://evil.example/@a/video/7180046031445429547'));
    expect(await service.resolve(link)).toBe(link);
    expect(away).toHaveBeenCalledTimes(1);
    const looping = answers(...Array.from({ length: 10 }, () => redirect('https://vm.tiktok.com/ZMabc/')));
    expect(await service.resolve(link)).toBe(link);
    expect(looping).toHaveBeenCalledTimes(5);
    const plain = answers(redirect('http://www.tiktok.com/@a/video/7180046031445429547')); // not https
    expect(await service.resolve(link)).toBe(link);
    expect(plain).toHaveBeenCalledTimes(1);
  });

  it('does not ask anyone about a link that is not a TikTok short link', async () => {
    const fetchMock = answers();
    const links: VideoLink[] = [short('https://www.instagram.com/reel/abc/'), short('https://www.youtube.com/watch?v=YiCrPaeUESg'), short('https://www.tiktok.com/@a/video/7180046031445429547'), short('https://www.tiktok.com/@jebel')];
    for (const link of links) expect(await service.resolve(link)).toBe(link);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
