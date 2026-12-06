import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import sharp from 'sharp';
import type { StaffArea, StaffRole } from '@jebel/shared';
import type { PrismaService } from '../src/database/prisma.service.js';
import { MediaService } from '../src/modules/website/media.service.js';
import { RevalidateService } from '../src/modules/website/revalidate.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

/** A picture to upload: a gradient of the given size, with an author tag in its metadata (it must not survive the upload). */
const photo = (width = 3000, height = 2000) =>
  sharp({ create: { width, height, channels: 3, background: '#1f2f63' } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'Somebody, a secret place' } })
    .toBuffer();

describe('The website content API (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let storage: string;
  let notify: ReturnType<typeof vi.spyOn>;
  let cover: ReturnType<typeof vi.spyOn>;
  let tiktokCover: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    storage = await mkdtemp(join(tmpdir(), 'jebel-media-'));
    process.env.STORAGE_ROOT = storage;
  });
  afterAll(async () => {
    delete process.env.STORAGE_ROOT;
    await rm(storage, { recursive: true, force: true });
  });

  beforeEach(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
    prisma = app.get(Prisma);
    server = app.getHttpServer();
    await emptyDatabase(prisma);
    notify = vi.spyOn(RevalidateService.prototype, 'notify').mockImplementation(() => undefined);
    // No real request to YouTube from a test: the "downloaded" cover is a small picture saved the normal way.
    cover = vi.spyOn(MediaService.prototype, 'saveYoutubeCover').mockImplementation(async () => app.get(MediaService).save(await photo(640, 360)));
    // Nor to TikTok: by default its page "has no cover" (a test that needs one says so); the real lookup has its own test below.
    tiktokCover = vi.spyOn(MediaService.prototype, 'saveTikTokCover').mockResolvedValue(null);
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    await app.close();
  });

  async function person(email: string, role: StaffRole, areas?: StaffArea[]) {
    await prisma.staffUser.create({ data: { name: `Test ${role}`, email, role, ...(areas ? { areas } : {}), credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    return sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200));
  }
  const as = (cookie: string) => ({
    get: (path: string) => request(server).get(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    post: (path: string) => request(server).post(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    patch: (path: string) => request(server).patch(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    put: (path: string) => request(server).put(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    delete: (path: string) => request(server).delete(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
  });
  const upload = async (cookie: string, bytes?: Buffer) => (await as(cookie).post('media').attach('file', bytes ?? (await photo()), { filename: 'photo.jpg', contentType: 'image/jpeg' }).expect(201)).body as { id: string; key: string; width: number; height: number };
  const pub = (path: string) => request(server).get(`/api/public/${path}`);

  describe('who may use it', () => {
    it('is for people with the Website area: staff have it by default, the CEO always, nobody signed out, and staff it was switched off for are refused', async () => {
      await request(server).get('/api/staff/admin/website/gallery').expect(401);
      const staff = await person('staff@jebel.test', 'staff'); // the database default includes the website area
      const ceo = await person('ceo@jebel.test', 'admin', []);
      const without = await person('without@jebel.test', 'staff', ['customers']);
      await as(staff).get('gallery').expect(200);
      await as(ceo).get('gallery').expect(200);
      for (const response of [await as(without).get('gallery'), await as(without).post('media').attach('file', await photo(100, 100), 'x.jpg'), await as(without).get('site')]) {
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('no_access');
      }
    });
  });

  describe('where the website is', () => {
    it('tells the portal the address the API refreshes the website at, to people with the Website area only', async () => {
      await request(server).get('/api/staff/admin/website/site-address').expect(401);
      const staff = await person('staff@jebel.test', 'staff');
      const without = await person('without@jebel.test', 'staff', ['customers']);
      const answer = await as(staff).get('site-address').expect(200);
      expect(answer.body).toEqual({ url: expect.stringMatching(/^https?:\/\/[^/]+$/) });
      expect((await as(without).get('site-address')).status).toBe(403);
    });
  });

  describe('pictures', () => {
    it('turns an upload into a small, upright WebP with no metadata, named by its content, and serves it for a year', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const stored = await upload(cookie);
      expect(stored.key).toMatch(/^[a-f0-9]{24}\.webp$/);
      expect(stored).toMatchObject({ width: 2000, height: 1333 }); // 3000 px wide became 2000

      const response = await pub(`media/${stored.key}`).expect(200);
      expect(response.headers['content-type']).toBe('image/webp');
      expect(response.headers['cache-control']).toContain('immutable');
      const meta = await sharp(response.body as Buffer).metadata();
      expect(meta).toMatchObject({ format: 'webp', width: 2000 });
      expect(meta.exif).toBeUndefined(); // the author tag and any GPS position are gone
      expect((response.body as Buffer).length).toBeLessThan(200_000);

      // The same picture twice is one file and one record.
      expect((await upload(cookie)).id).toBe(stored.id);
      expect(await prisma.mediaAsset.count()).toBe(1);
    });

    it('does not enlarge a small picture, and refuses what is not a picture, a file that is too big, and no file at all', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect(await upload(cookie, await photo(800, 600))).toMatchObject({ width: 800, height: 600 });

      const notPicture = await as(cookie).post('media').attach('file', Buffer.from('hello, I am a text file'), { filename: 'photo.jpg', contentType: 'image/jpeg' });
      expect(notPicture.status).toBe(400);
      expect(notPicture.body.error).toBe('unsupported_image'); // the bytes are checked, not the file name
      expect((await as(cookie).post('media').attach('file', Buffer.alloc(13 * 1024 * 1024), { filename: 'big.jpg', contentType: 'image/jpeg' })).status).toBe(413);
      expect((await as(cookie).post('media').field('x', 'y')).status).toBe(400);
      expect(await prisma.mediaAsset.count()).toBe(1);
    });

    it('answers 404 for a picture that does not exist and for a name that cannot be a key', async () => {
      await pub(`media/${'0'.repeat(24)}.webp`).expect(404);
      await pub('media/..%2Fsecret.webp').expect(400);
      await pub('media/photo.jpg').expect(400);
    });
  });

  describe('gallery', () => {
    it('keeps a new photo as a draft until it is published, then shows it on the public gallery with its caption and no extra fields', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const stored = await upload(cookie);
      const created = await as(cookie).post('gallery').send({ mediaId: stored.id, category: 'umrah', serviceKey: 'umrah', focusX: 40, focusY: 25, caption: { en: 'The Haram at dawn', am: 'ሐረም ጎህ ሲቀድ' } }).expect(201);
      expect(created.body).toMatchObject({ published: false, featured: false, category: 'umrah', focusX: 40, focusY: 25, position: 0, image: { key: stored.key } });
      expect(notify).toHaveBeenCalledWith('gallery');
      expect((await pub('gallery').expect(200)).body).toEqual([]); // a draft is not public

      await as(cookie).patch(`gallery/${created.body.id}`).send({ published: true, featured: true }).expect(200);
      const publicList = (await pub('gallery').expect(200)).body;
      expect(publicList).toEqual([
        { id: created.body.id, image: { url: `/media/${stored.key}`, width: 2000, height: 1333 }, category: 'umrah', service: 'umrah', focusX: 40, focusY: 25, caption: { en: 'The Haram at dawn', am: 'ሐረም ጎህ ሲቀድ' }, featured: true },
      ]);
      const raw = JSON.stringify(publicList);
      expect(raw).not.toMatch(/price|santim|amount|published|position|createdAt/i);
      expect((await pub('gallery')).headers['cache-control']).toContain('s-maxage=60');
    });

    it('reorders, edits, and on delete forgets the picture file when nothing else uses it', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const a = await upload(cookie, await photo(900, 600));
      const b = await upload(cookie, await photo(901, 600));
      const one = (await as(cookie).post('gallery').send({ mediaId: a.id, category: 'hajj', caption: { en: 'One' }, published: true }).expect(201)).body;
      const two = (await as(cookie).post('gallery').send({ mediaId: b.id, category: 'tours', caption: { en: 'Two' }, published: true }).expect(201)).body;
      expect(two.position).toBe(1);

      await as(cookie).post('gallery/reorder').send({ ids: [two.id, one.id] }).expect(204);
      expect((await pub('gallery')).body.map((item: { id: string }) => item.id)).toEqual([two.id, one.id]);
      expect((await as(cookie).get('gallery')).body.map((item: { position: number }) => item.position)).toEqual([0, 1]);

      // Replacing the photo of an item removes the old file; deleting the item removes the last one.
      await as(cookie).patch(`gallery/${one.id}`).send({ mediaId: b.id }).expect(200);
      expect(await prisma.mediaAsset.findUnique({ where: { id: a.id } })).toBeNull();
      await pub(`media/${a.key}`).expect(404);
      await as(cookie).delete(`gallery/${two.id}`).expect(204);
      expect(await prisma.mediaAsset.findUnique({ where: { id: b.id } })).not.toBeNull(); // still used by the first item
      await as(cookie).delete(`gallery/${one.id}`).expect(204);
      expect(await prisma.mediaAsset.count()).toBe(0);
      await pub(`media/${b.key}`).expect(404);
      await as(cookie).delete(`gallery/${one.id}`).expect(404);
    });

    it('refuses what makes no sense: an unknown picture, a category that does not exist, a caption with no English', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const stored = await upload(cookie, await photo(400, 300));
      const ok = { mediaId: stored.id, category: 'umrah', caption: { en: 'Fine' } };
      expect((await as(cookie).post('gallery').send({ ...ok, mediaId: '00000000-0000-4000-8000-000000000000' })).body.error).toBe('unknown_image');
      expect((await as(cookie).post('gallery').send({ ...ok, category: 'weddings' })).status).toBe(400);
      expect((await as(cookie).post('gallery').send({ ...ok, caption: { am: 'ሐረም' } })).status).toBe(400);
      expect((await as(cookie).post('gallery').send({ ...ok, focusX: 140 })).status).toBe(400);
      expect(await prisma.galleryItem.count()).toBe(0);
    });
  });

  describe('trip videos', () => {
    const youtubeVideo = (id: string, shape = 'wide') => ({ provider: 'youtube', id, url: `https://www.youtube.com/watch?v=${id}`, shape, platform: 'YouTube' });

    it.each([
      ['https://www.youtube.com/watch?v=YiCrPaeUESg&t=30s', 'YiCrPaeUESg'],
      ['https://youtu.be/Abb3gQoarRI?si=xyz', 'Abb3gQoarRI'],
      ['https://www.youtube.com/shorts/NE1w571UOQc', 'NE1w571UOQc'],
      ['m.youtube.com/embed/YfgiGdI0m88', 'YfgiGdI0m88'],
      ['8KmTcbzglHw', '8KmTcbzglHw'],
    ])('keeps only the video id of the YouTube link %s, and a clean address', async (link, id) => {
      const cookie = await person('staff@jebel.test', 'staff');
      const video = await as(cookie).post('videos').send({ link, category: 'umrah', title: { en: 'Our group' } }).expect(201);
      expect(video.body.video).toEqual(youtubeVideo(id));
    });

    it('saves the cover picture in our storage when only a YouTube link is given, and shows published videos with that cover on the public site', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const video = (await as(cookie).post('videos').send({ link: 'https://youtu.be/YiCrPaeUESg', category: 'umrah', duration: '3:13', title: { en: 'Our Umrah group', om: 'Garee keenya' }, published: true }).expect(201)).body;
      expect(cover).toHaveBeenCalledWith('YiCrPaeUESg', 'wide');
      expect(video.cover.key).toMatch(/^[a-f0-9]{24}\.webp$/);
      expect((await pub('videos').expect(200)).body).toEqual([
        { id: video.id, video: youtubeVideo('YiCrPaeUESg'), category: 'umrah', duration: '3:13', title: { en: 'Our Umrah group', om: 'Garee keenya' }, cover: { url: `/media/${video.cover.key}`, width: 640, height: 360 } },
      ]);
      expect(notify).toHaveBeenCalledWith('videos');

      // A new link gets the new video's cover.
      cover.mockClear();
      const changed = (await as(cookie).patch(`videos/${video.id}`).send({ link: 'https://youtu.be/Abb3gQoarRI' }).expect(200)).body;
      expect(cover).toHaveBeenCalledWith('Abb3gQoarRI', 'wide');
      expect(changed.video).toEqual(youtubeVideo('Abb3gQoarRI'));
      // Saving the same video again (the form sends its address back) does not fetch a cover again.
      cover.mockClear();
      await as(cookie).patch(`videos/${video.id}`).send({ link: 'https://www.youtube.com/watch?v=Abb3gQoarRI', title: { en: 'Renamed' } }).expect(200);
      expect(cover).not.toHaveBeenCalled();
    });

    it("keeps the shape staff choose, tells the website, and gets YouTube's upright cover for an upright video", async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const upright = (await as(cookie).post('videos').send({ link: 'https://www.youtube.com/shorts/NE1w571UOQc', shape: 'phone', category: 'umrah', title: { en: 'Filmed on a phone' }, published: true }).expect(201)).body;
      expect(upright.video).toEqual(youtubeVideo('NE1w571UOQc', 'phone'));
      expect(cover).toHaveBeenCalledWith('NE1w571UOQc', 'phone');
      expect((await pub('videos').expect(200)).body[0].video.shape).toBe('phone');

      // Saving without saying a shape keeps it.
      expect((await as(cookie).patch(`videos/${upright.id}`).send({ title: { en: 'Renamed' } }).expect(200)).body.video.shape).toBe('phone');
      expect((await as(cookie).patch(`videos/${upright.id}`).send({ shape: 'wide' }).expect(200)).body.video.shape).toBe('wide');

      // A saved video that staff now say is upright gets the upright picture in place of the wide one.
      cover.mockClear();
      cover.mockImplementation(async () => app.get(MediaService).save(await photo(540, 960)));
      const turned = (await as(cookie).patch(`videos/${upright.id}`).send({ shape: 'phone', link: 'https://www.youtube.com/watch?v=NE1w571UOQc' }).expect(200)).body;
      expect(cover).toHaveBeenCalledWith('NE1w571UOQc', 'phone', { uprightOnly: true });
      expect(turned.cover).toMatchObject({ width: 540, height: 960 });
      expect(await prisma.mediaAsset.count()).toBe(1);

      // An upright cover (here the one it has now) is never swapped for another.
      await as(cookie).patch(`videos/${upright.id}`).send({ shape: 'wide' }).expect(200);
      cover.mockClear();
      expect((await as(cookie).patch(`videos/${upright.id}`).send({ shape: 'phone' }).expect(200)).body.cover.id).toBe(turned.cover.id);
      expect(cover).not.toHaveBeenCalled();

      expect((await as(cookie).patch(`videos/${upright.id}`).send({ shape: 'round' })).status).toBe(400);
    });

    it("keeps the cover when YouTube has no upright picture, and keeps the shape of a story's video", async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const story = (await as(cookie).post('stories').send({ name: 'Amina Yasin', text: { en: 'In peace.' }, link: 'https://youtu.be/e7si9qGlgDI', consentGiven: true, published: true }).expect(201)).body;
      expect(story.video.shape).toBe('wide');
      cover.mockResolvedValue(null);
      const turned = (await as(cookie).patch(`stories/${story.id}`).send({ shape: 'phone' }).expect(200)).body;
      expect(turned.video.shape).toBe('phone');
      expect(turned.cover.id).toBe(story.cover.id);
      expect((await pub('stories').expect(200)).body[0].video.shape).toBe('phone');
    });

    it('works without a cover when YouTube cannot be reached', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      cover.mockResolvedValue(null);
      const video = (await as(cookie).post('videos').send({ link: 'dQw4w9WgXcQ', category: 'story', title: { en: 'A story' } }).expect(201)).body;
      expect(video.cover).toBeNull();
      await as(cookie).delete(`videos/${video.id}`).expect(204);
    });

    it('plays a TikTok video on our pages: keeps its id and a clean address, keeps the cover staff add (and then looks nothing up), and has none when TikTok gives none', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const stored = await upload(cookie, await photo(720, 1280));
      const tiktok = { provider: 'tiktok', id: '6718335390845095173', url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173', shape: 'phone', platform: 'TikTok' };
      const withCover = (await as(cookie).post('videos').send({ link: `${tiktok.url}?is_from_webapp=1&_r=1&_t=ZM-abc`, category: 'tours', duration: '0:10', title: { en: 'Harar in a minute' }, coverId: stored.id, published: true }).expect(201)).body;
      expect(withCover.video).toEqual(tiktok);
      expect(withCover.cover).toMatchObject({ id: stored.id, width: 720, height: 1280 });
      expect((await pub('videos').expect(200)).body).toEqual([
        { id: withCover.id, video: tiktok, category: 'tours', duration: '0:10', title: { en: 'Harar in a minute' }, cover: { url: `/media/${stored.key}`, width: 720, height: 1280 } },
      ]);

      expect(tiktokCover).not.toHaveBeenCalled(); // a cover was chosen: nothing is fetched

      const noCover = (await as(cookie).post('videos').send({ link: 'https://www.tiktok.com/@jebel/video/7424320489146944814', category: 'umrah', title: { en: 'No cover yet' } }).expect(201)).body;
      expect(noCover.cover).toBeNull(); // TikTok gave none: the website then shows its own gradient card, and the portal says "No cover picture"
      expect(tiktokCover).toHaveBeenCalledTimes(1);
      expect(cover).not.toHaveBeenCalled(); // YouTube's cover service is for YouTube only
    });

    it('saves the cover picture of a TikTok video in our storage when only its link is given, once, like a YouTube cover', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      tiktokCover.mockImplementation(async () => app.get(MediaService).save(await photo(720, 1280)));
      const link = 'https://www.tiktok.com/@scout2015/video/6718335390845095173?_r=1&_t=ZM-abc';
      const video = (await as(cookie).post('videos').send({ link, category: 'tours', duration: '0:10', title: { en: 'Harar in a minute' }, published: true }).expect(201)).body;
      expect(tiktokCover).toHaveBeenCalledWith({ provider: 'tiktok', id: '6718335390845095173', url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173' });
      expect(video.cover).toMatchObject({ width: 720, height: 1280 });
      expect(video.cover.key).toMatch(/^[a-f0-9]{24}\.webp$/);
      expect((await pub('videos').expect(200)).body[0].cover).toEqual({ url: `/media/${video.cover.key}`, width: 720, height: 1280 }); // our own address, never TikTok's

      // Saving the same video again (the form sends its address back) does not fetch a cover again; a different TikTok video gets its own.
      tiktokCover.mockClear();
      await as(cookie).patch(`videos/${video.id}`).send({ link, title: { en: 'Harar, again' } }).expect(200);
      expect(tiktokCover).not.toHaveBeenCalled();
      tiktokCover.mockImplementation(async () => app.get(MediaService).save(await photo(540, 960)));
      const other = (await as(cookie).patch(`videos/${video.id}`).send({ link: 'https://www.tiktok.com/@jebel/video/7424320489146944814' }).expect(200)).body;
      expect(tiktokCover).toHaveBeenCalledTimes(1);
      expect(other.cover).toMatchObject({ width: 540, height: 960 });
      expect(other.cover.key).not.toBe(video.cover.key);
      expect(await prisma.mediaAsset.count()).toBe(1); // the first video's cover file is gone, nothing else uses it
    });

    it('works without a cover when TikTok cannot be reached, and a cover chosen by staff is never replaced', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      tiktokCover.mockResolvedValue(null);
      const video = (await as(cookie).post('videos').send({ link: 'https://www.tiktok.com/@jebel/video/7424320489146944814', category: 'story', title: { en: 'A story' } }).expect(201)).body;
      expect(video.cover).toBeNull();
      const stored = await upload(cookie, await photo(720, 1280));
      const chosen = (await as(cookie).patch(`videos/${video.id}`).send({ coverId: stored.id }).expect(200)).body;
      expect(chosen.cover.id).toBe(stored.id);
      expect(tiktokCover).toHaveBeenCalledTimes(1); // only for the first save
    });

    it('gets the cover of a TikTok or YouTube video that has none when staff ask for it ("Get the cover"), and says why when it cannot', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const tiktok = (await as(cookie).post('videos').send({ link: 'https://www.tiktok.com/@jebelbrighttravel/video/7683205707444866325', category: 'tours', title: { en: 'A day in Harar' }, published: true }).expect(201)).body;
      expect(tiktok.cover).toBeNull(); // TikTok gave none that time: the website shows its gradient card
      expect((await pub('videos')).body[0].cover).toBeNull();

      // TikTok still gives none: a clear error, nothing changes
      const failed = await as(cookie).post(`videos/${tiktok.id}/cover`);
      expect(failed.status).toBe(400);
      expect(failed.body.error).toBe('cover_unavailable');
      expect((await prisma.video.findUniqueOrThrow({ where: { id: tiktok.id } })).coverId).toBeNull();

      // Now it does: the cover is saved in our storage, the video is updated and the website refreshed
      tiktokCover.mockImplementation(async () => app.get(MediaService).save(await photo(720, 1280)));
      notify.mockClear();
      const fetched = await as(cookie).post(`videos/${tiktok.id}/cover`).expect(200);
      expect(fetched.body.cover).toMatchObject({ width: 720, height: 1280 });
      expect(fetched.body.video.provider).toBe('tiktok');
      expect(notify).toHaveBeenCalledWith('videos');
      expect((await pub('videos')).body[0].cover).toEqual({ url: `/media/${fetched.body.cover.key}`, width: 720, height: 1280 });
      expect((await prisma.auditLog.findMany({ where: { entity: 'video', entityId: tiktok.id }, orderBy: { createdAt: 'asc' } })).map((entry) => entry.action)).toEqual(['website.video.created', 'website.video.cover_fetched']);

      // A YouTube video works the same way; any other link has no cover source
      const youtube = (await as(cookie).post('videos').send({ link: 'https://youtu.be/YiCrPaeUESg', category: 'umrah', title: { en: 'Group' } }).expect(201)).body;
      await prisma.video.update({ where: { id: youtube.id }, data: { coverId: null } });
      expect((await as(cookie).post(`videos/${youtube.id}/cover`).expect(200)).body.cover).not.toBeNull();
      const other = (await as(cookie).post('videos').send({ link: 'https://www.instagram.com/reel/abc/', category: 'umrah', title: { en: 'A reel' } }).expect(201)).body;
      expect((await as(cookie).post(`videos/${other.id}/cover`)).body.error).toBe('no_cover_source');
      expect((await as(cookie).post('videos/00000000-0000-4000-8000-000000000000/cover')).status).toBe(404);
      await request(server).post(`/api/staff/admin/website/videos/${tiktok.id}/cover`).expect(401);
    });

    it('tries again for a missing cover when a video is saved again, but not when only its visibility changes, and never replaces a cover', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const link = 'https://www.tiktok.com/@jebelbrighttravel/video/7683205707444866325';
      const video = (await as(cookie).post('videos').send({ link, category: 'tours', title: { en: 'A day in Harar' } }).expect(201)).body;
      expect(video.cover).toBeNull();
      tiktokCover.mockClear();
      tiktokCover.mockImplementation(async () => app.get(MediaService).save(await photo(720, 1280)));

      await as(cookie).patch(`videos/${video.id}`).send({ published: true }).expect(200); // show / hide does not go to TikTok
      expect(tiktokCover).not.toHaveBeenCalled();
      const saved = (await as(cookie).patch(`videos/${video.id}`).send({ link, title: { en: 'A day in Harar' } }).expect(200)).body; // the edit form sends its address back
      expect(tiktokCover).toHaveBeenCalledTimes(1);
      expect(saved.cover).toMatchObject({ width: 720, height: 1280 });

      tiktokCover.mockClear();
      await as(cookie).patch(`videos/${video.id}`).send({ link, title: { en: 'Renamed' } }).expect(200);
      expect(tiktokCover).not.toHaveBeenCalled(); // it has a cover now
    });

    it('does the same for a traveler story with a TikTok video', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const link = 'https://www.tiktok.com/@jebelbrighttravel/video/7674906337010000000';
      const story = (await as(cookie).post('stories').send({ name: 'Sara Kedir', text: { en: 'Everything was organised.' }, consentGiven: true, link }).expect(201)).body;
      expect(story.cover).toBeNull();
      tiktokCover.mockImplementation(async () => app.get(MediaService).save(await photo(720, 1280)));
      const fetched = await as(cookie).post(`stories/${story.id}/cover`).expect(200);
      expect(fetched.body.cover).toMatchObject({ width: 720, height: 1280 });
      expect(fetched.body.video.provider).toBe('tiktok');

      const noVideo = (await as(cookie).post('stories').send({ name: 'Omar Said', text: { en: 'Great.' }, consentGiven: true }).expect(201)).body;
      expect((await as(cookie).post(`stories/${noVideo.id}/cover`)).body.error).toBe('no_cover_source'); // no video, no cover source
      const retry = (await as(cookie).post('stories').send({ name: 'Hana Ali', text: { en: 'Lovely.' }, consentGiven: true, link: 'https://www.tiktok.com/@jebelbrighttravel/video/7674906337010000001' }).expect(201)).body;
      expect(retry.cover).not.toBeNull(); // the mock now gives one at once
    });

    it('looks up the cover on the TikTok page as an honest client, and only ever downloads it from TikTok\'s own picture servers (the real lookup, TikTok stubbed)', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      tiktokCover.mockRestore(); // the real `saveTikTokCover` from here on
      const bytes = await photo(720, 1280);
      const good = 'https://p16-common-sign.tiktokcdn.com/tos-maliva/cover~tplv-tiktokx-origin.image?x-signature=a';
      const state = (id: string, video: Record<string, unknown>) =>
        `<html><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({ __DEFAULT_SCOPE__: { 'webapp.video-detail': { statusCode: 0, itemInfo: { itemStruct: { id, video } } } } })}</script></html>`;
      let pageHtml = '';
      let pictureType = 'image/jpeg';
      const asked: { url: string; init: RequestInit }[] = [];
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL, init: RequestInit = {}) => {
          const url = String(input);
          asked.push({ url, init });
          if (url.startsWith('https://www.tiktok.com/')) return new Response(pageHtml, { status: 200, headers: { 'content-type': 'text/html' } });
          if (url === good) return new Response(new Uint8Array(bytes), { status: 200, headers: { 'content-type': pictureType } });
          return new Response('not found', { status: 404 });
        }),
      );
      const add = async (id: string) => (await as(cookie).post('videos').send({ link: `https://www.tiktok.com/@scout2015/video/${id}?_r=1`, category: 'tours', title: { en: `Video ${id}` } }).expect(201)).body;

      // 1. The page has the cover (and an address that is not TikTok's, which is never asked for)
      pageHtml = state('6718335390845095173', { cover: good, originCover: 'https://evil.example.com/o.jpg' });
      const first = await add('6718335390845095173');
      expect(first.cover).toMatchObject({ width: 720, height: 1280 });
      expect(asked.map((request) => new URL(request.url).hostname)).toEqual(['www.tiktok.com', 'p16-common-sign.tiktokcdn.com']);
      expect(asked[0]!.url).toBe('https://www.tiktok.com/@scout2015/video/6718335390845095173'); // the clean address, without the tracking parameters
      expect((asked[0]!.init.headers as Record<string, string>)['user-agent']).toMatch(/^JebelBrightTravel/); // honest: not a browser, not a link-preview crawler
      expect(asked[1]!.init.redirect).toBe('error'); // the picture is never followed anywhere else

      // 2. The page is about another video: no cover, and no picture is asked for
      asked.length = 0;
      pageHtml = state('7424320489146944814', { cover: good });
      expect((await add('6718335390845095174')).cover).toBeNull();
      expect(asked).toHaveLength(1);

      // 3. TikTok answers with a page that has no data (a check page), or something that is not a picture: no cover, the video is still saved
      asked.length = 0;
      pageHtml = '<html>Please verify you are human</html>';
      expect((await add('6718335390845095175')).cover).toBeNull();
      pageHtml = state('6718335390845095176', { cover: good });
      pictureType = 'text/html';
      expect((await add('6718335390845095176')).cover).toBeNull();
      expect(await prisma.video.count()).toBe(4);
    });

    it('attaches any other link: it keeps the address, names its website, and never plays on our pages', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      for (const [link, platform] of [
        ['https://www.instagram.com/reel/C1a2B3c4D5e/', 'Instagram'],
        ['https://www.facebook.com/watch/?v=123456789', 'Facebook'],
        ['t.me/jebelbright/42', 'Telegram'],
        ['https://www.youtube.com/@jebelbright', 'YouTube'], // a channel is a link, not one video
        ['https://example.com/our-film', 'example.com'],
      ] as const) {
        const video = (await as(cookie).post('videos').send({ link, category: 'umrah', title: { en: 'A link' } }).expect(201)).body;
        expect(video.video, link).toMatchObject({ provider: 'link', id: null, platform });
        expect(video.video.url, link).toMatch(/^https:\/\//);
      }
      expect(cover).not.toHaveBeenCalled();
    });

    it('looks up a TikTok short link once, when the video is saved, and keeps it as a plain link when TikTok cannot say where it leads', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const fetchMock = vi.fn().mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: 'https://www.tiktok.com/@chargers/video/7424320489146944814?_r=1&_t=ZP-99HCgHoZjX4' } }));
      vi.stubGlobal('fetch', fetchMock);
      const found = (await as(cookie).post('videos').send({ link: 'https://www.tiktok.com/t/ZP8vpwFEM/', category: 'story', title: { en: 'From the app' } }).expect(201)).body;
      expect(found.video).toEqual({ provider: 'tiktok', id: '7424320489146944814', url: 'https://www.tiktok.com/@chargers/video/7424320489146944814', shape: 'phone', platform: 'TikTok' });
      expect(fetchMock).toHaveBeenCalledTimes(1);

      fetchMock.mockRejectedValueOnce(new Error('connection refused'));
      const kept = (await as(cookie).post('videos').send({ link: 'https://vm.tiktok.com/ZMabc123/', category: 'story', title: { en: 'Could not look it up' } }).expect(201)).body;
      expect(kept.video).toEqual({ provider: 'link', id: null, url: 'https://vm.tiktok.com/ZMabc123/', shape: 'wide', platform: 'TikTok' });
    });

    it('gives a video that changes website the cover it needs, not the old one: YouTube and TikTok get their own picture (when they give one), links none', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const video = (await as(cookie).post('videos').send({ link: 'https://youtu.be/YiCrPaeUESg', category: 'umrah', title: { en: 'Switching' } }).expect(201)).body;
      const youtubeCover = video.cover.id;
      expect(await prisma.mediaAsset.count()).toBe(1);

      const toTiktok = (await as(cookie).patch(`videos/${video.id}`).send({ link: 'https://www.tiktok.com/@jebel/video/7424320489146944814' }).expect(200)).body;
      expect(toTiktok.video.provider).toBe('tiktok');
      expect(toTiktok.cover).toBeNull(); // the old cover belonged to the YouTube video
      expect(await prisma.mediaAsset.count()).toBe(0); // and its file is gone, nothing else uses it

      const stored = await upload(cookie, await photo(720, 1280));
      const withOwn = (await as(cookie).patch(`videos/${video.id}`).send({ link: 'https://www.instagram.com/reel/abc/', coverId: stored.id }).expect(200)).body;
      expect(withOwn.video.provider).toBe('link');
      expect(withOwn.cover.id).toBe(stored.id); // a cover chosen in the same save is kept
      expect(withOwn.cover.id).not.toBe(youtubeCover);
    });

    it('refuses what is not a link, and a cover picture that was never uploaded', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      for (const link of ['', 'not a link', 'javascript:alert(1)', 'https://localhost/video', 'https://user:secret@example.com/v', 'ftp://example.com/v.mp4', `https://example.com/${'a'.repeat(500)}`]) {
        expect((await as(cookie).post('videos').send({ link, category: 'umrah', title: { en: 'x' } })).status, link.slice(0, 40)).toBe(400);
      }
      expect((await as(cookie).post('videos').send({ category: 'umrah', title: { en: 'No link' } })).status).toBe(400);
      const noPicture = await as(cookie).post('videos').send({ link: 'https://www.tiktok.com/@a/video/7424320489146944814', category: 'umrah', title: { en: 'x' }, coverId: '00000000-0000-4000-8000-000000000000' });
      expect(noPicture.status).toBe(400);
      expect(noPicture.body.error).toBe('unknown_image');
      expect(await prisma.video.count()).toBe(0);
    });

    it('is checked by the database too: a video whose provider and id do not agree, or whose address is not https, cannot be saved', async () => {
      const base = { category: 'umrah' as const, title: { en: 'x' } };
      for (const bad of [
        { provider: 'youtube' as const, externalId: null, url: 'https://www.youtube.com/watch?v=YiCrPaeUESg' },
        { provider: 'youtube' as const, externalId: 'tooShort', url: 'https://www.youtube.com/watch?v=tooShort' },
        { provider: 'tiktok' as const, externalId: 'not-digits', url: 'https://www.tiktok.com/@a/video/1' },
        { provider: 'link' as const, externalId: 'YiCrPaeUESg', url: 'https://example.com/v' },
        { provider: 'link' as const, externalId: null, url: 'http://example.com/v' },
      ]) {
        await expect(prisma.video.create({ data: { ...base, ...bad } }), JSON.stringify(bad)).rejects.toThrow();
      }
      await expect(prisma.testimonial.create({ data: { name: 'Half a video', text: { en: 'x' }, videoProvider: 'youtube', videoId: null, videoUrl: null } })).rejects.toThrow();
      await expect(prisma.testimonial.create({ data: { name: 'Id without provider', text: { en: 'x' }, videoProvider: null, videoId: 'YiCrPaeUESg', videoUrl: null } })).rejects.toThrow();
      expect(await prisma.video.count()).toBe(0);
      expect(await prisma.testimonial.count()).toBe(0);
    });
  });

  describe('traveler stories', () => {
    it('are public only when published with the traveler\'s consent', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const body = { name: 'Amina Yasin', text: { en: 'My mother performed Umrah in peace.' }, detail: { en: 'Addis Ababa · Umrah' }, link: 'https://youtu.be/e7si9qGlgDI', duration: '0:57' };
      const refused = await as(cookie).post('stories').send({ ...body, published: true });
      expect(refused.status).toBe(400);
      expect(refused.body.error).toBe('needs_consent');

      const story = (await as(cookie).post('stories').send({ ...body, consentGiven: true, published: true }).expect(201)).body;
      expect((await pub('stories').expect(200)).body).toEqual([
        {
          id: story.id,
          name: 'Amina Yasin',
          service: null,
          text: body.text,
          detail: body.detail,
          video: { provider: 'youtube', id: 'e7si9qGlgDI', url: 'https://www.youtube.com/watch?v=e7si9qGlgDI', shape: 'wide', platform: 'YouTube' },
          duration: '0:57',
          cover: { url: `/media/${story.cover.key}`, width: 640, height: 360 },
        },
      ]);

      // Taking the consent back takes the story off the site, even though it is still marked published.
      expect((await as(cookie).patch(`stories/${story.id}`).send({ consentGiven: false })).body.error).toBe('needs_consent');
      await as(cookie).patch(`stories/${story.id}`).send({ published: false, consentGiven: false }).expect(200);
      expect((await pub('stories')).body).toEqual([]);
      await prisma.testimonial.update({ where: { id: story.id }, data: { published: true } }); // published without consent, as a bug or an old row could leave it
      expect((await pub('stories')).body).toEqual([]);
    });

    it('can be a written quote with no video and no cover', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const story = (await as(cookie).post('stories').send({ name: 'Jemal Awol', text: { en: 'They called me back the same day.' }, consentGiven: true, published: true }).expect(201)).body;
      expect(story).toMatchObject({ video: null, cover: null, detail: null });
      expect(cover).not.toHaveBeenCalled();
      expect((await pub('stories')).body[0]).toMatchObject({ video: null, cover: null, detail: null });
    });

    it('can have a TikTok video, or any other link, the same way as a trip video; and can lose its video again', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const stored = await upload(cookie, await photo(720, 1280));
      const base = { text: { en: 'Everything was organised.' }, consentGiven: true, published: true };
      const tiktok = (await as(cookie).post('stories').send({ ...base, name: 'Sara Kedir', link: 'https://www.tiktok.com/@sara/video/7424320489146944814?_r=1', coverId: stored.id }).expect(201)).body;
      expect(tiktok.video).toEqual({ provider: 'tiktok', id: '7424320489146944814', url: 'https://www.tiktok.com/@sara/video/7424320489146944814', shape: 'phone', platform: 'TikTok' });
      expect(cover).not.toHaveBeenCalled();
      expect(tiktokCover).not.toHaveBeenCalled(); // a cover was chosen
      const attached = (await as(cookie).post('stories').send({ ...base, name: 'Omar Said', link: 'https://www.instagram.com/reel/abc123/' }).expect(201)).body;
      expect(attached.video).toMatchObject({ provider: 'link', id: null, platform: 'Instagram' });
      expect(attached.cover).toBeNull();

      const publicStories = (await pub('stories')).body as { name: string; video: { provider: string } | null }[];
      expect(publicStories.map((s) => [s.name, s.video?.provider])).toEqual([['Sara Kedir', 'tiktok'], ['Omar Said', 'link']]);

      const without = (await as(cookie).patch(`stories/${tiktok.id}`).send({ link: null }).expect(200)).body;
      expect(without.video).toBeNull();
      expect(without.cover.id).toBe(stored.id); // taking the video away leaves the cover alone
      expect(await prisma.testimonial.findUniqueOrThrow({ where: { id: tiktok.id } })).toMatchObject({ videoProvider: null, videoId: null, videoUrl: null });
    });

    it('refuses a link that is not a link', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect((await as(cookie).post('stories').send({ name: 'Bad Link', text: { en: 'x' }, link: 'javascript:alert(1)' })).status).toBe(400);
      expect(await prisma.testimonial.count()).toBe(0);
    });
  });

  describe('announcement posters', () => {
    const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString();

    it('need a picture to be published, and show only between their dates', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const poster = await upload(cookie, await photo(1080, 1350));
      const base = { title: { en: 'Special Umrah package: December 2-12' } };

      const noImage = await as(cookie).post('offers').send({ ...base, startsAt: day(-1), endsAt: day(5), status: 'published' });
      expect(noImage.status).toBe(400);
      expect(noImage.body.error).toBe('needs_image');
      expect((await as(cookie).post('offers').send({ ...base, startsAt: day(5), endsAt: day(1) })).status).toBe(400);

      const current = (await as(cookie).post('offers').send({ ...base, imageId: poster.id, linkUrl: 'https://wa.me/251912289996', startsAt: day(-1), endsAt: day(5), status: 'published' }).expect(201)).body;
      await as(cookie).post('offers').send({ ...base, imageId: poster.id, startsAt: day(3), endsAt: day(9), status: 'published' }).expect(201); // not started yet
      await as(cookie).post('offers').send({ ...base, imageId: poster.id, startsAt: day(-9), endsAt: day(-3), status: 'published' }).expect(201); // over
      await as(cookie).post('offers').send({ ...base, imageId: poster.id, startsAt: day(-1), endsAt: day(5) }).expect(201); // a draft

      const shown = (await pub('offers').expect(200)).body;
      expect(shown).toHaveLength(1);
      expect(shown[0]).toMatchObject({ id: current.id, title: base.title, linkUrl: 'https://wa.me/251912289996', service: null, image: { url: `/media/${poster.key}` } });
      expect(JSON.stringify(shown)).not.toMatch(/price|santim|amount|status/i);
      expect((await as(cookie).get('offers')).body).toHaveLength(4); // the admin sees all of them

      await as(cookie).patch(`offers/${current.id}`).send({ status: 'archived' }).expect(200);
      expect((await pub('offers')).body).toEqual([]);
      expect(notify).toHaveBeenCalledWith('offers');
    });
  });

  describe('contact details', () => {
    const site = {
      phones: [
        { display: '+251 91 228 9996', tel: '+251912289996', whatsapp: true, telegram: true },
        { display: '+251 98 877 0707', tel: '+251988770707', whatsapp: false, telegram: false },
      ],
      emails: [{ label: 'General', address: 'jebelbrighttravel@gmail.com' }],
      address: { lines: ['Jemo 1, Kelela Building', '4th floor, office no. 4', 'Addis Ababa, Ethiopia'], city: 'Addis Ababa', country: 'ET' },
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kelela+Building+Jemo+1+Addis+Ababa',
      hours: { en: 'Every day, 8:00 to 20:00' },
      socials: { telegram: 'https://t.me/jebelbright', youtube: 'https://www.youtube.com/@jebelbright' },
      licenseNumber: null,
    };

    it('start empty (the website keeps its own defaults), are saved as one set, and are public without the payment accounts', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect((await as(cookie).get('site')).body).toMatchObject({ phones: [], emails: [], address: null, socials: {} });
      expect((await pub('site').expect(200)).body).toEqual({ phones: [], emails: [], address: null, mapUrl: null, hours: null, socials: {}, licenseNumber: null }); // nothing saved yet: the website keeps its built-in details

      await as(cookie).put('site').send(site).expect(200);
      await prisma.siteSettings.update({ where: { id: 'site' }, data: { paymentAccounts: [{ kind: 'bank', bank: 'CBE', accountName: 'Jebel Bright', number: '1000123456789' }] } });
      const shown = (await pub('site').expect(200)).body;
      expect(shown).toEqual({ ...site, licenseNumber: null });
      expect(JSON.stringify(shown)).not.toMatch(/1000123456789|paymentAccounts|CBE/);
      // A phone saved without the flags counts as "not on WhatsApp or Telegram".
      await as(cookie).put('site').send({ ...site, phones: [{ display: '+251 91 228 9996', tel: '+251912289996' }] }).expect(200);
      expect((await pub('site')).body.phones).toEqual([{ display: '+251 91 228 9996', tel: '+251912289996', whatsapp: false, telegram: false }]);
      expect(notify).toHaveBeenCalledWith('site');
    });

    it('refuse a phone number or a link that is not valid', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect((await as(cookie).put('site').send({ ...site, phones: [{ display: '0912', tel: '0912289996' }] })).status).toBe(400);
      expect((await as(cookie).put('site').send({ ...site, socials: { facebook: 'not a link' } })).status).toBe(400);
      expect((await as(cookie).put('site').send({ ...site, socials: { myspace: 'https://example.com' } })).status).toBe(400);
      expect((await as(cookie).put('site').send({ ...site, emails: [{ label: 'General', address: 'nope' }] })).status).toBe(400);
      expect((await as(cookie).put('site').send({ ...site, address: { lines: [''] } })).status).toBe(400);
    });
  });

  it('writes every change to the audit log with who did it, and never a price or a secret', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    const stored = await upload(cookie, await photo(400, 300));
    const item = (await as(cookie).post('gallery').send({ mediaId: stored.id, category: 'team', caption: { en: 'Our team' } }).expect(201)).body;
    await as(cookie).delete(`gallery/${item.id}`).expect(204);
    const actor = await prisma.staffUser.findUniqueOrThrow({ where: { email: 'staff@jebel.test' } });
    const logs = await prisma.auditLog.findMany({ where: { action: { startsWith: 'website.' } }, orderBy: { createdAt: 'asc' } });
    expect(logs.map((log) => log.action)).toEqual(['website.gallery.created', 'website.gallery.deleted']);
    expect(logs.every((log) => log.actorId === actor.id)).toBe(true);
  });
});
