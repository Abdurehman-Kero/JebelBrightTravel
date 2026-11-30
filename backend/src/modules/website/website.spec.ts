import type { ConfigService } from '@nestjs/config';
import { RevalidateService } from './revalidate.service.js';

// What a person may paste as a video link (YouTube, TikTok, any other address) is read by `parseVideoLink` in @jebel/shared, which
// has its own tests; the TikTok short links by `video-links.service.spec.ts`.

describe('RevalidateService', () => {
  const config = (values: Record<string, string | undefined>) => ({ get: (key: string) => values[key] }) as unknown as ConfigService<never, true>;
  afterEach(() => vi.unstubAllGlobals());

  it('asks the website to refresh the tags, with the shared secret', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);
    const service = new RevalidateService(config({ FRONTEND_URL: 'https://site.example', REVALIDATE_SECRET: 'a-long-shared-secret' }));
    expect(await service.send(['gallery', 'videos'])).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as [string, { method: string; headers: Record<string, string>; body: string }];
    expect(url).toBe('https://site.example/api/revalidate');
    expect(init.method).toBe('POST');
    expect(init.headers['x-revalidate-secret']).toBe('a-long-shared-secret');
    expect(JSON.parse(init.body)).toEqual({ tags: ['gallery', 'videos'] });
  });

  it('sends nothing without a secret, and never fails the caller when the website is down or refuses', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await new RevalidateService(config({ FRONTEND_URL: 'https://site.example' })).send(['gallery'])).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    const withSecret = new RevalidateService(config({ FRONTEND_URL: 'https://site.example', REVALIDATE_SECRET: 'a-long-shared-secret' }));
    fetchMock.mockRejectedValueOnce(new Error('connection refused'));
    expect(await withSecret.send(['gallery'])).toBe(false);
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401 });
    expect(await withSecret.send(['gallery'])).toBe(false);
  });

  it('uses a built-in secret only while developing, so the editing screens work with no setup, and never in production or tests', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);
    expect(await new RevalidateService(config({ FRONTEND_URL: 'http://localhost:3000', NODE_ENV: 'development' })).send(['site'])).toBe(true);
    const [, init] = fetchMock.mock.calls[0] as [string, { headers: Record<string, string> }];
    expect(init.headers['x-revalidate-secret']).toBe('jebel-development-revalidate-secret');

    fetchMock.mockClear();
    for (const NODE_ENV of ['production', 'test']) {
      expect(await new RevalidateService(config({ FRONTEND_URL: 'https://site.example', NODE_ENV })).send(['site']), NODE_ENV).toBe(false);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    // an explicit secret always wins, in development too
    await new RevalidateService(config({ FRONTEND_URL: 'http://localhost:3000', NODE_ENV: 'development', REVALIDATE_SECRET: 'a-long-shared-secret' })).send(['site']);
    expect((fetchMock.mock.calls[0] as [string, { headers: Record<string, string> }])[1].headers['x-revalidate-secret']).toBe('a-long-shared-secret');
  });
});
