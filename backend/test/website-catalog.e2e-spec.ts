import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import sharp from 'sharp';
import { createBookingReference, type StaffArea, type StaffRole } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { RevalidateService } from '../src/modules/website/revalidate.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

const photo = (width = 1600, height = 1200) => sharp({ create: { width, height, channels: 3, background: '#1f2f63' } }).jpeg().toBuffer();
/** A calendar day, `offset` days from today, as the forms send it. */
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

type Level = { id: string; title: { en: string }; published: boolean; position: number; departureCount: number };
type Departure = { id: string; levelId: string; level: { en: string }; date: string; returnDate: string | null; days: number | null; capacity: number; seatsSold: number; seatsHeld: number; seatsLeft: number; hotelDistanceM: number | null; includes: string[]; shown: boolean };
type Tour = { id: string; title: { en: string }; text: { en: string }; days: number | null; photo: { id: string; key: string; width: number; height: number } | null; focusX: number; focusY: number; position: number; published: boolean } & Record<string, unknown>;

// What the Staff Portal's Website area manages besides the pictures and videos: the levels of Umrah, the Umrah departures the
// website lists, and the tours inside Ethiopia, with what the public website may read of them.
describe('Umrah levels, departures and tours (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let storage: string;
  let notify: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    storage = await mkdtemp(join(tmpdir(), 'jebel-catalog-'));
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
    await runSeed(prisma, { sample: false }); // the services, the three levels of Umrah and the list of other places
    notify = vi.spyOn(RevalidateService.prototype, 'notify').mockImplementation(() => undefined);
  });
  afterEach(async () => {
    vi.restoreAllMocks();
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
  const pub = (path: string) => request(server).get(`/api/public/${path}`);
  const upload = async (cookie: string, bytes?: Buffer) => (await as(cookie).post('media').attach('file', bytes ?? (await photo()), { filename: 'photo.jpg', contentType: 'image/jpeg' }).expect(201)).body as { id: string; key: string };
  const levels = async (cookie: string) => (await as(cookie).get('levels').expect(200)).body as Level[];
  /** The id of one of the seeded Umrah levels (Standard unless another address is given). */
  const levelId = async (_cookie: string, slug = 'umrah-standard') => (await prisma.package.findUniqueOrThrow({ where: { slug } })).id;
  const addDeparture = async (cookie: string, body: Record<string, unknown>) => (await as(cookie).post('departures').send({ levelId: await levelId(cookie), date: day(30), returnDate: day(44), capacity: 40, hotelDistanceM: 600, includes: ['visa', 'flights'], shown: true, ...body }).expect(201)).body as Departure;

  describe('who may use it', () => {
    it('is for people with the Website area: staff by default, the CEO always, nobody signed out, and staff it was switched off for are refused', async () => {
      for (const path of ['levels', 'departures', 'tours', 'tour-places']) await request(server).get(`/api/staff/admin/website/${path}`).expect(401);
      const staff = await person('staff@jebel.test', 'staff');
      const without = await person('without@jebel.test', 'staff', ['customers']);
      for (const path of ['levels', 'departures', 'tours', 'tour-places']) {
        await as(staff).get(path).expect(200);
        const refused = await as(without).get(path);
        expect(refused.status, path).toBe(403);
        expect(refused.body.error).toBe('no_access');
      }
      expect((await as(without).post('levels').send({ title: { en: 'X' } })).status).toBe(403);
    });
  });

  describe('Umrah levels', () => {
    it('start with the three the agency sells, named in every language, and can be added, renamed, hidden, ordered and deleted', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const seeded = await levels(cookie);
      expect(seeded.map((level) => level.title.en)).toEqual(['Economy Umrah', 'Standard Umrah', 'Ramadan Umrah']);
      expect(seeded.every((level) => level.published && level.departureCount === 0)).toBe(true);
      expect((seeded[1]!.title as Record<string, string>).om).toBe('Umraa Idilee');

      const created = (await as(cookie).post('levels').send({ title: { en: 'Premium Umrah', ar: 'عمرة مميزة' } }).expect(201)).body as Level;
      expect(created).toMatchObject({ published: false, position: 3, departureCount: 0 });
      const row = await prisma.package.findUniqueOrThrow({ where: { id: created.id } });
      expect(row).toMatchObject({ serviceKey: 'umrah', status: 'draft' });
      expect(row.slug).toMatch(/^umrah-premium-umrah-[a-f0-9]{6}$/);
      expect(notify).toHaveBeenCalledWith('departures');

      const shown = (await as(cookie).patch(`levels/${created.id}`).send({ title: { en: 'Premium Umrah Plus' }, published: true }).expect(200)).body as Level;
      expect(shown).toMatchObject({ title: { en: 'Premium Umrah Plus' }, published: true });
      await as(cookie).patch(`levels/${created.id}`).send({ published: false }).expect(200);

      await as(cookie).post('levels/reorder').send({ ids: [created.id, ...seeded.map((level) => level.id)] }).expect(204);
      expect((await levels(cookie))[0]!.id).toBe(created.id);

      await as(cookie).delete(`levels/${created.id}`).expect(204);
      await as(cookie).delete(`levels/${created.id}`).expect(404);
      expect((await prisma.auditLog.findMany({ where: { entity: 'level' }, orderBy: { createdAt: 'asc' } })).map((log) => log.action)).toEqual(['website.level.created', 'website.level.updated', 'website.level.updated', 'website.level.reordered', 'website.level.deleted']);
    });

    it('need an English name, and a level with departures or bookings cannot be deleted', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect((await as(cookie).post('levels').send({ title: { om: 'Umraa' } })).status).toBe(400);
      expect((await as(cookie).post('levels').send({ title: { en: '  ' } })).status).toBe(400);
      const id = await levelId(cookie);
      await addDeparture(cookie, {});
      const refused = await as(cookie).delete(`levels/${id}`);
      expect(refused.status).toBe(400);
      expect(refused.body.error).toBe('has_departures');
      expect((await levels(cookie)).find((level) => level.id === id)!.departureCount).toBe(1);

      const empty = await levelId(cookie, 'umrah-economy');
      const customer = await prisma.customer.create({ data: { name: 'Abdi Hassan', phone: '+251910000101' } });
      await prisma.booking.create({ data: { reference: createBookingReference(), serviceKey: 'umrah', saleMode: 'package', customerId: customer.id, packageId: empty } });
      expect((await as(cookie).delete(`levels/${empty}`)).body.error).toBe('in_use');
    });
  });

  describe('Umrah departures', () => {
    it('are added with their level, dates, seats, hotel distance and what is included; the days come from the dates and the seats left from the seats', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const created = await addDeparture(cookie, { date: '2027-01-12', returnDate: '2027-01-26', capacity: 40, seatsSold: 10, hotelDistanceM: 600, includes: ['visa', 'flights', 'hotels', 'visa'] });
      expect(created).toMatchObject({ level: { en: 'Standard Umrah' }, date: '2027-01-12', returnDate: '2027-01-26', days: 14, capacity: 40, seatsSold: 10, seatsHeld: 0, seatsLeft: 30, hotelDistanceM: 600, shown: true });
      expect(created.includes).toEqual(['visa', 'flights', 'hotels']); // a repeated one is kept once
      expect(notify).toHaveBeenCalledWith('departures');
      expect((await as(cookie).get('departures').expect(200)).body).toHaveLength(1);
      expect((await prisma.auditLog.findMany({ where: { entity: 'departure' } })).map((log) => log.action)).toEqual(['website.departure.created']);
    });

    it('get their status from the seats and from "shown": open, only a few seats, full, or closed (not shown)', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const status = async (id: string) => (await prisma.departure.findUniqueOrThrow({ where: { id } })).status;
      const open = await addDeparture(cookie, { capacity: 40, seatsSold: 10 });
      const few = await addDeparture(cookie, { capacity: 10, seatsSold: 7 });
      const full = await addDeparture(cookie, { capacity: 10, seatsSold: 10 });
      const hidden = await addDeparture(cookie, { shown: false });
      expect([await status(open.id), await status(few.id), await status(full.id), await status(hidden.id)]).toEqual(['open', 'few_seats', 'full', 'closed']);
      expect(hidden.shown).toBe(false);

      // changing the seats or showing it again works the status out again
      await as(cookie).patch(`departures/${open.id}`).send({ seatsSold: 38 }).expect(200);
      await as(cookie).patch(`departures/${full.id}`).send({ capacity: 20 }).expect(200);
      await as(cookie).patch(`departures/${hidden.id}`).send({ shown: true }).expect(200);
      expect([await status(open.id), await status(full.id), await status(hidden.id)]).toEqual(['few_seats', 'open', 'open']);
    });

    it('are refused with a reason when the level is not an Umrah level, the dates or the seats do not fit, or a field is out of range', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const good = { levelId: await levelId(cookie), date: day(30), returnDate: day(44), capacity: 40, shown: true };
      const tour = (await as(cookie).post('tours').send({ title: { en: 'Harar' }, text: { en: 'Old city' } }).expect(201)).body as Tour;
      expect((await as(cookie).post('departures').send({ ...good, levelId: tour.id })).body.error).toBe('unknown_level'); // a tour is not an Umrah level
      expect((await as(cookie).post('departures').send({ ...good, levelId: '00000000-0000-4000-8000-000000000000' })).body.error).toBe('unknown_level');
      expect((await as(cookie).post('departures').send({ ...good, returnDate: day(20) })).body.error).toBe('invalid_dates');
      expect((await as(cookie).post('departures').send({ ...good, seatsSold: 41 })).body.error).toBe('seats_over_capacity');
      for (const bad of [{ date: '12/01/2027' }, { date: 'tomorrow' }, { capacity: -1 }, { capacity: 1.5 }, { hotelDistanceM: 60000 }, { includes: ['wifi'] }, { levelId: 'not-an-id' }]) {
        expect((await as(cookie).post('departures').send({ ...good, ...bad })).status, JSON.stringify(bad)).toBe(400);
      }
      expect(await prisma.departure.count()).toBe(0);

      // seats held for waiting quotes (set by the booking system) count too
      const made = await addDeparture(cookie, { capacity: 10, seatsSold: 2 });
      await prisma.departure.update({ where: { id: made.id }, data: { seatsHeld: 5 } });
      const over = await as(cookie).patch(`departures/${made.id}`).send({ seatsSold: 6 });
      expect(over.body.error).toBe('seats_over_capacity');
      expect((await as(cookie).patch(`departures/${made.id}`).send({ seatsSold: 5 }).expect(200)).body).toMatchObject({ seatsHeld: 5, seatsSold: 5, seatsLeft: 0 });
      await as(cookie).patch(`departures/${'0198a3a0-0000-7000-8000-000000000000'}`).send({ capacity: 5 }).expect(404);
    });

    it('can be deleted, unless a booking refers to it (hide it instead)', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const free = await addDeparture(cookie, {});
      await as(cookie).delete(`departures/${free.id}`).expect(204);
      await as(cookie).delete(`departures/${free.id}`).expect(404);

      const used = await addDeparture(cookie, {});
      const customer = await prisma.customer.create({ data: { name: 'Abdi Hassan', phone: '+251910000102' } });
      await prisma.booking.create({ data: { reference: createBookingReference(), serviceKey: 'umrah', saleMode: 'package', customerId: customer.id, packageId: used.levelId, departureId: used.id } });
      const refused = await as(cookie).delete(`departures/${used.id}`);
      expect(refused.status).toBe(400);
      expect(refused.body.error).toBe('in_use');
      await as(cookie).patch(`departures/${used.id}`).send({ shown: false }).expect(200);
    });

    it('reach the public website only when shown, not yet left, and of a published level; with the seats left and nothing else', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const soon = await addDeparture(cookie, { date: day(10), returnDate: day(24), capacity: 40, seatsSold: 10, hotelDistanceM: 300, includes: ['visa', 'guide'] });
      const later = await addDeparture(cookie, { date: day(60), returnDate: null, capacity: 20, seatsSold: 20, hotelDistanceM: null, includes: [] });
      await addDeparture(cookie, { date: day(-5), returnDate: day(9) }); // already left
      await addDeparture(cookie, { date: day(15), shown: false }); // not shown
      const draftLevel = (await as(cookie).post('levels').send({ title: { en: 'Draft level' } }).expect(201)).body as Level;
      await addDeparture(cookie, { levelId: draftLevel.id, date: day(20) }); // its level is not shown
      await prisma.departure.update({ where: { id: soon.id }, data: { seatsHeld: 4 } }); // held for waiting quotes

      const list = (await pub('departures').expect(200)).body as Record<string, unknown>[];
      expect(list.map((item) => item.id)).toEqual([soon.id, later.id]); // soonest first
      expect(list[0]).toEqual({ id: soon.id, level: expect.objectContaining({ en: 'Standard Umrah', om: 'Umraa Idilee' }), date: day(10), days: 14, seatsLeft: 26, hotelDistanceM: 300, includes: ['visa', 'guide'] });
      expect(list[1]).toMatchObject({ days: null, seatsLeft: 0, hotelDistanceM: null, includes: [] }); // sold out: the card says Full
      for (const item of list) expect(Object.keys(item).sort()).toEqual(['date', 'days', 'hotelDistanceM', 'id', 'includes', 'level', 'seatsLeft']); // no capacity, no bookings, no price
      expect((await pub('departures')).headers['cache-control']).toContain('s-maxage=60');
    });
  });

  describe('tours', () => {
    it('is public with its page: texts, place, group, length, rating, what it includes, the photo and its credit; never a price', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect((await as(cookie).post('tours').send({ title: { en: 'Harar' }, text: { en: 'x' }, photoId: '00000000-0000-4000-8000-000000000000' })).body.error).toBe('unknown_image');
      expect((await as(cookie).post('tours').send({ title: { en: 'Harar' } })).status).toBe(400); // the text is required too
      for (const bad of [{ theme: 'beach' }, { rating: 5.4 }, { rating: 0 }, { nights: -1 }, { days: 0 }, { location: { am: 'ሐረር' } }]) {
        expect((await as(cookie).post('tours').send({ title: { en: 'Harar' }, text: { en: 'x' }, ...bad })).status, JSON.stringify(bad)).toBe(400);
      }
      expect(await prisma.package.count({ where: { serviceKey: 'tour' } })).toBe(0);

      const stored = await upload(cookie);
      const details = { location: { en: 'Harari, Ethiopia', am: 'ሐረሪ' }, category: { en: 'Cultural Heritage' }, theme: 'culture', days: 3, nights: 2, rating: 4.7, details: { en: 'The City of Peace.' }, highlight: { en: 'History.' }, photoCredit: 'A photographer, CC BY 4.0' };
      const tour = (await as(cookie).post('tours').send({ title: { en: 'Harar', om: 'Harar' }, text: { en: 'The walled old city.' }, includes: { en: ' Mosques \n\nMarkets', ar: 'الأسواق' }, ...details, photoId: stored.id, focusX: 40, focusY: 30, featured: true, published: true }).expect(201)).body as Tour;
      expect(tour).toMatchObject({ ...details, includes: { en: 'Mosques\nMarkets', ar: 'الأسواق' }, focusX: 40, focusY: 30, featured: true, published: true, position: 0, photo: { id: stored.id, key: stored.key } });
      expect(notify).toHaveBeenCalledWith('tours');
      const publicTours = (await pub('tours').expect(200)).body as { tours: Record<string, unknown>[]; places: string[] };
      expect(publicTours.tours).toEqual([{ id: tour.id, slug: expect.stringMatching(/^harar-[0-9a-f]{6}$/), title: { en: 'Harar', om: 'Harar' }, text: { en: 'The walled old city.' }, ...details, includes: { en: ['Mosques', 'Markets'], ar: ['الأسواق'] }, photo: { url: `/media/${stored.key}`, width: 1600, height: 1200 }, focusX: 40, focusY: 30, featured: true }]);
      expect(publicTours.places).toHaveLength(13); // the owner's list, from the reference data
      expect((await pub('tours')).headers['cache-control']).toContain('s-maxage=60');
      expect(JSON.stringify(publicTours)).not.toMatch(/price|santim|amount|deposit/i);

      // A part that is emptied leaves the page; the rest stays.
      const emptied = (await as(cookie).patch(`tours/${tour.id}`).send({ rating: null, includes: null, details: null, nights: null }).expect(200)).body as Tour;
      expect(emptied).toMatchObject({ rating: null, includes: null, details: null, nights: null, highlight: { en: 'History.' }, theme: 'culture' });
    });

    it('can be hidden, reordered, given another photo (the old file goes) and deleted (its photo goes)', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const first = await upload(cookie, await photo(1000, 800));
      const second = await upload(cookie, await photo(1200, 900));
      const harar = (await as(cookie).post('tours').send({ title: { en: 'Harar' }, text: { en: 'a' }, photoId: first.id, published: true }).expect(201)).body as Tour;
      const bale = (await as(cookie).post('tours').send({ title: { en: 'Bale' }, text: { en: 'b' }, photoId: second.id, published: true }).expect(201)).body as Tour;
      expect(((await pub('tours')).body.tours as { id: string }[]).map((t) => t.id)).toEqual([harar.id, bale.id]);

      await as(cookie).post('tours/reorder').send({ ids: [bale.id, harar.id] }).expect(204);
      expect(((await pub('tours')).body.tours as { id: string }[]).map((t) => t.id)).toEqual([bale.id, harar.id]);

      await as(cookie).patch(`tours/${harar.id}`).send({ published: false }).expect(200);
      expect(((await pub('tours')).body.tours as { id: string }[]).map((t) => t.id)).toEqual([bale.id]);
      await as(cookie).patch(`tours/${harar.id}`).send({ published: true }).expect(200);

      const third = await upload(cookie, await photo(1400, 700));
      const replaced = (await as(cookie).patch(`tours/${harar.id}`).send({ photoId: third.id, days: 3 }).expect(200)).body as Tour;
      expect(replaced.photo?.id).toBe(third.id);
      expect(await prisma.mediaAsset.findUnique({ where: { id: first.id } })).toBeNull(); // nothing else used the old photo
      expect(await prisma.packageMedia.count({ where: { packageId: harar.id } })).toBe(1);
      // Another photo does not keep the old photographer's name; without a photo the tour stays shown, as a plain card.
      await as(cookie).patch(`tours/${harar.id}`).send({ photoCredit: 'Someone, CC BY 2.0' }).expect(200);
      expect(((await as(cookie).patch(`tours/${harar.id}`).send({ photoId: null }).expect(200)).body as Tour)).toMatchObject({ photo: null, photoCredit: null, published: true });
      expect(await prisma.mediaAsset.findUnique({ where: { id: third.id } })).toBeNull();

      await as(cookie).delete(`tours/${bale.id}`).expect(204);
      expect(await prisma.mediaAsset.findUnique({ where: { id: second.id } })).toBeNull();
      await as(cookie).delete(`tours/${bale.id}`).expect(404);
      expect((await prisma.auditLog.findMany({ where: { entity: 'tour' } })).map((log) => log.action)).toContain('website.tour.deleted');
    });

    it('never shows a draft; a tour without a photo is shown without one; one that bookings refer to cannot be deleted', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const row = await prisma.package.create({ data: { serviceKey: 'tour', slug: 'tour-no-photo', title: { en: 'No photo' }, summary: { en: 'x' }, status: 'published' } });
      await as(cookie).post('tours').send({ title: { en: 'A draft' }, text: { en: 'x' }, photoId: (await upload(cookie)).id }).expect(201);
      expect((await pub('tours')).body.tours).toMatchObject([{ id: row.id, slug: 'no-photo', photo: null, includes: null, rating: null, theme: null }]);

      const customer = await prisma.customer.create({ data: { name: 'Abdi Hassan', phone: '+251910000103' } });
      await prisma.booking.create({ data: { reference: createBookingReference(), serviceKey: 'tour', saleMode: 'package', customerId: customer.id, packageId: row.id } });
      expect((await as(cookie).delete(`tours/${row.id}`)).body.error).toBe('in_use');
    });
  });

  describe('the other places of the tours page', () => {
    it('start as the owner\'s list and can be edited: trimmed, without repeats, in the order given', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      expect(((await as(cookie).get('tour-places').expect(200)).body.places as string[]).slice(0, 3)).toEqual(['Dinsho', 'Wendo', 'Hawassa']);
      const saved = (await as(cookie).put('tour-places').send({ places: ['  Lalibela ', 'Gondar', 'lalibela', 'Axum'] }).expect(200)).body;
      expect(saved.places).toEqual(['Lalibela', 'Gondar', 'Axum']);
      expect(notify).toHaveBeenCalledWith('tours');
      expect(((await pub('tours')).body as { places: string[] }).places).toEqual(['Lalibela', 'Gondar', 'Axum']);
      await as(cookie).put('tour-places').send({ places: [] }).expect(200);
      expect(((await pub('tours')).body as { places: string[] }).places).toEqual([]);
      for (const bad of [{ places: [''] }, { places: ['  '] }, { places: ['x'.repeat(61)] }, { places: Array.from({ length: 61 }, (_, i) => `Place ${i}`) }, { places: 'Lalibela' }]) {
        expect((await as(cookie).put('tour-places').send(bad)).status, JSON.stringify(bad).slice(0, 40)).toBe(400);
      }
    });
  });

  describe('the database refuses nonsense on its own', () => {
    it('a return before the departure, a hotel further than 50 km, a focus point outside the photo', async () => {
      const level = await prisma.package.findUniqueOrThrow({ where: { slug: 'umrah-standard' } });
      const departure = { packageId: level.id, departureDate: new Date('2027-01-12T00:00:00Z'), capacity: 10 };
      await expect(prisma.departure.create({ data: { ...departure, returnDate: new Date('2027-01-01T00:00:00Z') } })).rejects.toThrow();
      await expect(prisma.departure.create({ data: { ...departure, hotelDistanceM: 60000 } })).rejects.toThrow();
      await expect(prisma.departure.create({ data: { ...departure, hotelDistanceM: -1 } })).rejects.toThrow();
      await expect(prisma.package.update({ where: { id: level.id }, data: { focusX: 101 } })).rejects.toThrow();
      await expect(prisma.package.update({ where: { id: level.id }, data: { focusY: -1 } })).rejects.toThrow();
      expect(await prisma.departure.count()).toBe(0);
    });
  });
});
