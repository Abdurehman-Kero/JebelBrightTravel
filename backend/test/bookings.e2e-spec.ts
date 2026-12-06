import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import type { StaffArea, StaffRole } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

// The booking core: the list and its saved views, Today, one booking in full, and the whole life of a booking from the request to "completed",
// with the deposit going through Payments (recorded by one person, verified by another).
describe('Bookings (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let counter = 0;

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
    await runSeed(prisma, { sample: false });
    counter = 0;
  });
  afterEach(async () => {
    await app.close();
  });

  async function person(name: string, role: StaffRole, areas?: StaffArea[]) {
    const email = `${name}@jebel.test`;
    const user = await prisma.staffUser.create({ data: { name: `Test ${name}`, email, role, ...(areas ? { areas } : {}), credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    return { cookie: sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200)), id: user.id };
  }
  const get = (cookie: string, path: string) => request(server).get(`/api/staff/bookings${path}`).set('Cookie', cookie);
  const post = (cookie: string, path: string, body: object = {}) => request(server).post(`/api/staff/bookings${path}`).set('Cookie', cookie).send(body);
  const phone = () => `+2519${String(++counter).padStart(8, '0')}`;
  /** A booking made by staff, the way the New booking screen does it. */
  const create = async (cookie: string, extra: object = {}) =>
    (await post(cookie, '', { name: 'Abdi Hassan', phone: phone(), service: 'umrah', summary: 'Standard Umrah, 2 adults', source: 'office', travelers: ['ABDI HASSAN', 'FATUMA ALI'], ...extra }).expect(201)).body as { reference: string };
  const idOf = async (reference: string) => (await prisma.booking.findUniqueOrThrow({ where: { reference } })).id;

  /** The deposit goes through Payments: one person records it, another verifies it. */
  async function payDeposit(reference: string, amountBirr: number, recorder: { cookie: string }, verifier: { cookie: string }) {
    const payment = (await request(server).post('/api/staff/payments').set('Cookie', recorder.cookie).send({ reference, amountBirr, method: 'bank_transfer' }).expect(201)).body;
    await request(server).post(`/api/staff/payments/${payment.id}/verify`).set('Cookie', verifier.cookie).expect(200);
  }

  it('is for everyone who signs in, whatever areas they have, and nobody else', async () => {
    await request(server).get('/api/staff/bookings').expect(401);
    for (const who of [await person('ceo', 'admin', []), await person('plain', 'staff'), await person('bare', 'staff', [])]) {
      expect((await get(who.cookie, '').expect(200)).body.items).toEqual([]);
      await get(who.cookie, '/today').expect(200);
    }
    const staff = await person('hanan', 'staff');
    expect((await get(staff.cookie, '/JB-26-000000')).status).toBe(404);
    expect((await get(staff.cookie, '/not-a-reference')).status).toBe(400);
  });

  it('makes a booking for a walk-in: the customer by phone, the travelers, the first history line, the booking is theirs', async () => {
    const hanan = await person('hanan', 'staff');
    const number = phone();
    const made = (await post(hanan.cookie, '', { name: 'Abdi Hassan', phone: number, service: 'umrah', summary: 'Standard Umrah, 2 adults', source: 'office', language: 'om', travelers: ['ABDI HASSAN', 'FATUMA ALI'] }).expect(201)).body;
    expect(made).toMatchObject({ stage: 'new_request', service: 'umrah', summary: 'Standard Umrah, 2 adults', source: 'office', assignee: { id: hanan.id }, customer: { name: 'Abdi Hassan', phone: number, language: 'om' } });
    expect(made.reference).toMatch(/^JB-\d{2}-\d{6}$/);
    expect(made.travelers.map((t: { name: string }) => t.name)).toEqual(['ABDI HASSAN', 'FATUMA ALI']);
    expect(made.travelers[0]).toMatchObject({ documentsState: 'missing', visaState: 'preparing', ticketState: 'pending', passport: 'missing' });
    expect(made.timeline.map((event: { type: string }) => event.type)).toEqual(['created']);

    // The same phone again: the same customer, a second booking; a hotel needs no visa or ticket.
    const hotel = (await post(hanan.cookie, '', { name: 'Another Name', phone: number, service: 'hotel', summary: 'Makkah, 7 nights', travelers: ['ABDI HASSAN'] }).expect(201)).body;
    expect(hotel.customer.id).toBe(made.customer.id);
    expect(hotel.customer.name).toBe('Abdi Hassan');
    expect(hotel.travelers[0]).toMatchObject({ visaState: 'not_needed', ticketState: 'not_needed' });
    expect(await prisma.customer.count()).toBe(1);

    for (const bad of [{}, { name: 'A', phone: 'x', service: 'umrah', summary: 's' }, { name: 'A', phone: number, service: 'cruise', summary: 's' }, { name: 'A', phone: number, service: 'umrah', summary: '' }]) {
      expect((await post(hanan.cookie, '', bad)).status, JSON.stringify(bad)).toBe(400);
    }
  });

  it('runs the whole life of a booking: price, a new price, yes, the deposit, preparation, travel, completed', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff', ['payments']);
    const { reference } = await create(hanan.cookie);

    // Nothing moves before its time.
    for (const step of ['advance', 'accept']) expect((await post(hanan.cookie, `/${reference}/${step}`)).status, step).toBe(400);
    for (const bad of [{}, { amountBirr: 0 }, { amountBirr: 10.005 }, { amountBirr: 100, validDays: 9 }]) expect((await post(hanan.cookie, `/${reference}/price`, bad)).status, JSON.stringify(bad)).toBe(400);

    let booking = (await post(hanan.cookie, `/${reference}/price`, { amountBirr: 200000, validDays: 3 }).expect(200)).body;
    expect(booking).toMatchObject({ stage: 'price_sent', money: { totalSantim: 20_000_000, paidSantim: 0, quote: { version: 1, totalSantim: 20_000_000, expired: false } } });
    booking = (await post(hanan.cookie, `/${reference}/price`, { amountBirr: 190000, reason: 'Group discount' }).expect(200)).body;
    expect(booking.money.quote).toMatchObject({ version: 2, totalSantim: 19_000_000 });
    expect(await prisma.quote.count({ where: { bookingId: await idOf(reference), status: 'expired' } })).toBe(1);
    expect(booking.timeline.filter((event: { type: string }) => event.type === 'quote')).toHaveLength(2);

    expect((await post(hanan.cookie, `/${reference}/accept`, { depositBirr: 999999 })).body.error).toBe('deposit_too_big');
    booking = (await post(hanan.cookie, `/${reference}/accept`, { depositBirr: 50000 }).expect(200)).body;
    expect(booking).toMatchObject({ stage: 'pending_payment', money: { totalSantim: 19_000_000, depositSantim: 5_000_000, quote: { status: 'accepted' } } });
    expect((await post(hanan.cookie, `/${reference}/advance`)).body.error).toBe('needs_deposit');

    // The deposit: recorded, it waits; the person who recorded it cannot verify it; another person verifies it, and the booking is confirmed.
    const payment = (await request(server).post('/api/staff/payments').set('Cookie', hanan.cookie).send({ reference, amountBirr: 20000, method: 'cash' })).status;
    expect(payment).toBe(403); // Hanan has no Payments area
    const recorded = (await request(server).post('/api/staff/payments').set('Cookie', selam.cookie).send({ reference, amountBirr: 20000, method: 'cash' }).expect(201)).body;
    expect((await get(hanan.cookie, `/${reference}`)).body.money).toMatchObject({ paidSantim: 0, waitingSantim: 2_000_000 });
    await request(server).post(`/api/staff/payments/${recorded.id}/verify`).set('Cookie', (await person('ceo', 'admin', [])).cookie).expect(200);
    booking = (await get(hanan.cookie, `/${reference}`)).body;
    expect(booking).toMatchObject({ stage: 'pending_payment', paymentStatus: 'partly_paid', money: { paidSantim: 2_000_000 } }); // 20,000 is less than the 50,000 deposit
    await payDeposit(reference, 30000, selam, await person('ceo2', 'admin', []));
    booking = (await get(hanan.cookie, `/${reference}`)).body;
    expect(booking).toMatchObject({ stage: 'confirmed', money: { paidSantim: 5_000_000 } });

    // Preparation: the checklist has to be complete before "ready".
    booking = (await post(hanan.cookie, `/${reference}/advance`).expect(200)).body;
    expect(booking).toMatchObject({ stage: 'in_progress', step: 'documents' });
    expect((await post(hanan.cookie, `/${reference}/advance`)).body.error).toBe('checklist_incomplete');
    await post(hanan.cookie, `/${reference}/checklist/documents`).expect(200);
    const traveler = booking.travelers[0];
    await request(server).patch(`/api/staff/bookings/${reference}/travelers/${traveler.id}`).set('Cookie', hanan.cookie).send({ visaState: 'approved', ticketState: 'issued' }).expect(200);
    expect((await post(hanan.cookie, `/${reference}/advance`)).body.error).toBe('checklist_incomplete'); // the second traveler still waits
    booking = (await post(hanan.cookie, `/${reference}/checklist/visa`).expect(200)).body;
    booking = (await post(hanan.cookie, `/${reference}/checklist/tickets`).expect(200)).body;
    expect(booking.travelers.every((t: { documentsState: string; visaState: string; ticketState: string }) => t.documentsState === 'verified' && t.visaState === 'approved' && t.ticketState === 'issued')).toBe(true);
    expect(booking.step).toBe('tickets'); // everything is done: the last step, waiting for "ready"

    for (const stage of ['ready_to_travel', 'traveling', 'completed']) expect((await post(hanan.cookie, `/${reference}/advance`).expect(200)).body.stage).toBe(stage);
    const final = (await get(hanan.cookie, `/${reference}`)).body;
    expect(final.stage).toBe('completed');
    expect((await post(hanan.cookie, `/${reference}/advance`)).status).toBe(400);
    expect((await post(hanan.cookie, `/${reference}/lost`, { reason: 'other' })).body.error).toBe('not_open');

    const stages = final.timeline.filter((event: { type: string }) => event.type === 'stage_change').map((event: { data: { to: string } }) => event.data.to);
    expect(stages).toEqual(['price_sent', 'pending_payment', 'confirmed', 'in_progress', 'ready_to_travel', 'traveling', 'completed']);
    expect((await prisma.booking.findUniqueOrThrow({ where: { reference } })).closedAt).not.toBeNull();
    expect(await prisma.auditLog.count({ where: { entity: 'booking', entityId: await idOf(reference) } })).toBeGreaterThan(8);
  });

  it('closes a request as lost and a booked trip as cancelled, always with a reason, once', async () => {
    const hanan = await person('hanan', 'staff');
    const early = (await create(hanan.cookie)).reference;
    expect((await post(hanan.cookie, `/${early}/lost`, {})).status).toBe(400);
    expect((await post(hanan.cookie, `/${early}/lost`, { reason: 'because' })).status).toBe(400);
    const lost = (await post(hanan.cookie, `/${early}/lost`, { reason: 'price_too_high' }).expect(200)).body;
    expect(lost).toMatchObject({ stage: 'lost', lostReason: 'price_too_high' });
    expect((await post(hanan.cookie, `/${early}/lost`, { reason: 'other' })).body.error).toBe('not_open');
    expect((await post(hanan.cookie, `/${early}/price`, { amountBirr: 100 })).body.error).toBe('not_open');

    const late = (await create(hanan.cookie)).reference;
    await post(hanan.cookie, `/${late}/price`, { amountBirr: 1000 }).expect(200);
    await post(hanan.cookie, `/${late}/accept`).expect(200);
    const cancelled = (await post(hanan.cookie, `/${late}/lost`, { reason: 'changed_plans' }).expect(200)).body;
    expect(cancelled).toMatchObject({ stage: 'cancelled', cancelReason: 'changed_plans', lostReason: null });
    expect(await prisma.booking.count({ where: { stage: 'lost' } })).toBe(1); // only the request counts in the lost-request reports
  });

  it('keeps notes and calls, and lets one person take a booking (the CEO may take it over)', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const ceo = await person('ceo', 'admin', []);
    const { reference } = await create(hanan.cookie);
    for (const bad of [{}, { kind: 'note', text: '   ' }, { kind: 'sms', text: 'x' }]) expect((await post(hanan.cookie, `/${reference}/entries`, bad)).status).toBe(400);
    await post(hanan.cookie, `/${reference}/entries`, { kind: 'note', text: 'Wants rooms close to the Haram' }).expect(200);
    const booking = (await post(selam.cookie, `/${reference}/entries`, { kind: 'call', text: 'Called, no answer' }).expect(200)).body;
    expect(booking.timeline.map((event: { type: string; text: string | null; who: { name: string } | null }) => [event.type, event.text, event.who?.name])).toEqual([
      ['created', null, 'Test hanan'],
      ['note', 'Wants rooms close to the Haram', 'Test hanan'],
      ['call', 'Called, no answer', 'Test selam'],
    ]);
    const refused = await post(selam.cookie, `/${reference}/assign`);
    expect([refused.status, refused.body.error]).toEqual([400, 'taken']);
    expect((await post(ceo.cookie, `/${reference}/assign`).expect(200)).body.assignee.id).toBe(ceo.id);
  });

  it('lists with saved views, search, a service filter and pages, with counts for the tabs', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const a = await create(hanan.cookie, { name: 'Zeynu Ali', summary: 'Umrah economy, 10 days', travelers: ['ZEYNU ALI'] });
    const b = await create(selam.cookie, { name: 'Rahma Suleiman', service: 'visa', summary: 'Dubai visit visa', travelers: ['RAHMA SULEIMAN'] });
    await post(hanan.cookie, `/${a.reference}/price`, { amountBirr: 100000 }).expect(200);
    await post(hanan.cookie, `/${a.reference}/accept`).expect(200);

    const all = (await get(hanan.cookie, '').expect(200)).body;
    expect(all.total).toBe(2);
    expect(all.counts).toMatchObject({ all: 2, mine: 1, price: 1, payment: 1 });
    expect(all.items[0]).toMatchObject({ stage: 'pending_payment', paymentStatus: 'unpaid', totalSantim: 10_000_000, paidSantim: 0, assignee: { id: hanan.id } }); // the one touched last first
    expect((await get(selam.cookie, '?view=mine').expect(200)).body.items.map((item: { reference: string }) => item.reference)).toEqual([b.reference]);
    expect((await get(hanan.cookie, '?view=price').expect(200)).body.items.map((item: { reference: string }) => item.reference)).toEqual([b.reference]);
    expect((await get(hanan.cookie, '?view=payment').expect(200)).body.items.map((item: { reference: string }) => item.reference)).toEqual([a.reference]);
    expect((await get(hanan.cookie, '?service=visa').expect(200)).body.total).toBe(1);
    expect((await get(hanan.cookie, '?q=zeynu').expect(200)).body.total).toBe(1);
    expect((await get(hanan.cookie, `?q=${a.reference.toLowerCase()}`).expect(200)).body.total).toBe(1);
    expect((await get(hanan.cookie, '?q=dubai').expect(200)).body.total).toBe(1); // what was asked for
    expect((await get(hanan.cookie, '?q=RAHMA%20SULEIMAN').expect(200)).body.total).toBe(1); // a traveler's name
    const digits = (await prisma.customer.findFirstOrThrow({ where: { name: 'Rahma Suleiman' } })).phone.slice(-7);
    expect((await get(hanan.cookie, `?q=${digits}`).expect(200)).body.items[0].reference).toBe(b.reference);
    const nine = (await prisma.customer.findFirstOrThrow({ where: { name: 'Rahma Suleiman' } })).phone.slice(-9);
    for (const typed of [`0${nine}`, `0${nine.slice(0, 3)}%20${nine.slice(3, 6)}%20${nine.slice(6)}`, `%2B251${nine}`, nine]) {
      expect((await get(hanan.cookie, `?q=${typed}`).expect(200)).body.items.map((item: { reference: string }) => item.reference)).toEqual([b.reference]); // a phone typed the way people write it
    }
    expect((await get(hanan.cookie, '?q=nobody').expect(200)).body.total).toBe(0);
    expect((await get(hanan.cookie, '?view=nonsense&page=abc').expect(200)).body).toMatchObject({ view: 'all', page: 1 }); // unknown values fall back
    expect((await get(hanan.cookie, '?page=2').expect(200)).body.items).toEqual([]);
  });

  it('finds bookings that need attention: expiring prices, documents, visas, departures soon, and counts them for Today', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff', ['payments']);
    const ceo = await person('ceo', 'admin', []);
    const old = (await create(hanan.cookie)).reference;
    await prisma.booking.update({ where: { reference: old }, data: { requestReceivedAt: new Date(Date.now() - 45 * 60_000) } });

    // A price that ends today.
    const expiring = (await create(hanan.cookie)).reference;
    await post(hanan.cookie, `/${expiring}/price`, { amountBirr: 5000 }).expect(200);
    await prisma.quote.updateMany({ where: { booking: { reference: expiring } }, data: { validUntil: new Date(Date.now() + 30_000) } });

    // A confirmed booking with documents missing and a visa in progress, on a trip that leaves in five days.
    const level = await prisma.package.findFirstOrThrow({ where: { serviceKey: 'umrah' } });
    const soon = new Date(Date.now() + 5 * 86_400_000);
    const departure = await prisma.departure.create({ data: { packageId: level.id, departureDate: soon, capacity: 40 } });
    const ready = (await create(hanan.cookie)).reference;
    await post(hanan.cookie, `/${ready}/price`, { amountBirr: 100000 }).expect(200);
    await post(hanan.cookie, `/${ready}/accept`).expect(200);
    await prisma.booking.update({ where: { reference: ready }, data: { departureId: departure.id } });
    await payDeposit(ready, 100000, selam, ceo);
    await post(hanan.cookie, `/${ready}/advance`).expect(200);
    await post(hanan.cookie, `/${ready}/checklist/documents`).expect(200);
    await request(server).patch(`/api/staff/bookings/${ready}/travelers/${(await get(hanan.cookie, `/${ready}`)).body.travelers[0].id}`).set('Cookie', hanan.cookie).send({ documentsState: 'received' }).expect(200);

    const views = (await get(hanan.cookie, '').expect(200)).body.counts;
    expect(views).toMatchObject({ price: 1, expiring: 1, docs: 1, visa: 1, departing: 1 });
    for (const [view, reference] of [['price', old], ['expiring', expiring], ['docs', ready], ['visa', ready], ['departing', ready]] as const) {
      expect((await get(hanan.cookie, `?view=${view}`).expect(200)).body.items.map((item: { reference: string }) => item.reference), view).toEqual([reference]);
    }

    const today = (await get(hanan.cookie, '/today').expect(200)).body;
    expect(today.stats).toMatchObject({ price: { count: 1 }, docs: { count: 1 }, departures: { count: 1, travelers: 2 }, expiring: { count: 1 }, visas: { count: 1 }, verify: { count: 0 } });
    expect(today.stats.price.oldestMinutes).toBeGreaterThanOrEqual(45);
    expect(today.tasks.map((task: { kind: string; reference: string }) => [task.kind, task.reference])).toEqual([['price', old], ['priceExpiring', expiring], ['docs', ready]]);
    expect(today.activity).toHaveLength(5);
    expect(today.activity[0]).toMatchObject({ reference: expect.stringMatching(/^JB-/), customer: 'Abdi Hassan' });
  });

  it('shows on the Dashboard what the person finished today, today at a glance, the active time and the whole activity', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const first = (await create(hanan.cookie)).reference;
    await create(hanan.cookie);
    await post(hanan.cookie, `/${first}/contacted`, { via: 'call' }).expect(200);
    await post(hanan.cookie, `/${first}/price`, { amountBirr: 5000 }).expect(200);

    const today = (await get(hanan.cookie, '/today').expect(200)).body;
    expect(today.overview).toMatchObject({ newBookings: 2, activeMinutes: 0 });
    expect(today.overview.activities).toBeGreaterThanOrEqual(4);
    expect(today.activity).toHaveLength(Math.min(5, today.overview.activities));
    expect(today.completed.map((entry: { kind: string; reference: string }) => [entry.kind, entry.reference])).toEqual([['priced', first], ['contacted', first]]);
    // Somebody else finished nothing.
    expect((await get(selam.cookie, '/today').expect(200)).body.completed).toEqual([]);

    // Two requests close together add the time between them; a long pause does not.
    const rewind = async (minutes: number) => {
      await new Promise((resolve) => setTimeout(resolve, 200)); // let the writes of the earlier requests finish
      await prisma.staffActivityDay.updateMany({ where: { staffUserId: hanan.id }, data: { activeSeconds: 3600, lastSeenAt: new Date(Date.now() - minutes * 60_000) } });
      await get(hanan.cookie, '/today').expect(200);
      await new Promise((resolve) => setTimeout(resolve, 200));
      return (await get(hanan.cookie, '/today').expect(200)).body.overview.activeMinutes as number;
    };
    expect(await rewind(10)).toBe(70);
    expect(await rewind(90)).toBe(60);

    const all = (await get(hanan.cookie, '/activity').expect(200)).body;
    expect(all).toMatchObject({ page: 1, pageSize: 25, total: today.overview.activities });
    expect(all.items[0]).toMatchObject({ reference: expect.stringMatching(/^JB-/) });
    expect((await get(hanan.cookie, '/activity?page=2').expect(200)).body.items).toEqual([]);
    await request(server).get('/api/staff/bookings/activity').expect(401);
  });

  it('prices a booking from the price list of its departure: the departure, the room and kind of each traveler, and a reason when the price is not the list price', async () => {
    const hanan = await person('hanan', 'staff');
    const level = await prisma.package.findFirstOrThrow({ where: { serviceKey: 'umrah' } });
    const future = (days: number) => new Date(Date.now() + days * 86_400_000);
    const departure = await prisma.departure.create({
      data: {
        packageId: level.id,
        departureDate: future(40),
        capacity: 40,
        priceOptions: { create: [{ roomType: 'quad', adultSantim: 18_500_000n, childSantim: 15_000_000n, infantSantim: 3_000_000n }, { roomType: 'double', adultSantim: 23_500_000n, childSantim: 15_000_000n }] },
      },
    });
    const full = await prisma.departure.create({ data: { packageId: level.id, departureDate: future(50), capacity: 10, seatsSold: 10, status: 'full' } });
    const past = await prisma.departure.create({ data: { packageId: level.id, departureDate: future(-5), capacity: 10 } });
    const hotelLevel = await prisma.package.create({ data: { serviceKey: 'tour', slug: 'tour-x', title: { en: 'Tour' }, summary: { en: 'x' } } });
    const tourDeparture = await prisma.departure.create({ data: { packageId: hotelLevel.id, departureDate: future(30), capacity: 10 } });

    const { reference } = await create(hanan.cookie, { travelers: ['ABDI HASSAN', 'FATUMA ALI', 'LITTLE ONE'] });
    expect((await get(hanan.cookie, `/${reference}`)).body.priceList).toBeNull(); // no departure yet
    const listed = (await get(hanan.cookie, `/${reference}/departures`).expect(200)).body as { id: string; seatsLeft: number }[];
    expect(listed.map((row) => row.id)).toEqual([departure.id]); // open, not past, of this service only
    expect(listed[0]!.seatsLeft).toBe(40);

    for (const [id, status] of [[full.id, 400], [past.id, 400], [tourDeparture.id, 400], ['00000000-0000-4000-8000-000000000000', 404]] as const) expect((await post(hanan.cookie, `/${reference}/departure`, { departureId: id })).status, id).toBe(status);
    expect((await post(hanan.cookie, `/${reference}/departure`, { departureId: full.id })).body.error).toBe('departure_closed');
    expect((await post(hanan.cookie, `/${reference}/departure`, {})).status).toBe(400);
    let booking = (await post(hanan.cookie, `/${reference}/departure`, { departureId: departure.id }).expect(200)).body;
    expect(booking.departure.id).toBe(departure.id);
    expect(booking.priceList).toMatchObject({ complete: false, totalSantim: null, rooms: ['quad', 'double'] }); // no rooms chosen yet
    expect((await prisma.booking.findUniqueOrThrow({ where: { reference } })).packageId).toBe(level.id);

    const [a, b, c] = booking.travelers as { id: string }[];
    const patch = (id: string, body: object) => request(server).patch(`/api/staff/bookings/${reference}/travelers/${id}`).set('Cookie', hanan.cookie).send(body);
    await patch(a!.id, { roomType: 'quad' }).expect(200);
    await patch(b!.id, { roomType: 'double' }).expect(200);
    await patch(c!.id, { roomType: 'quad', kind: 'child' }).expect(200);
    booking = (await get(hanan.cookie, `/${reference}`)).body;
    expect(booking.priceList).toMatchObject({ complete: true, totalSantim: 18_500_000 + 23_500_000 + 15_000_000 });
    expect(booking.priceList.lines.map((line: { unitSantim: number }) => line.unitSantim)).toEqual([18_500_000, 23_500_000, 15_000_000]);
    expect((await patch(c!.id, { roomType: 'suite' })).status).toBe(400);

    // The list price goes through as it is; any other price needs a reason, which is kept with the quote.
    const listedTotal = 570_000;
    const different = await post(hanan.cookie, `/${reference}/price`, { amountBirr: 500_000 });
    expect([different.status, different.body.error]).toEqual([400, 'reason_needed']);
    expect((await post(hanan.cookie, `/${reference}/price`, { amountBirr: 500_000, reason: 'ok' })).body.error).toBe('reason_needed'); // too short
    await post(hanan.cookie, `/${reference}/price`, { amountBirr: 500_000, reason: 'Group discount agreed by the manager' }).expect(200);
    const quote = await prisma.quote.findFirstOrThrow({ where: { booking: { reference } }, orderBy: { version: 'desc' } });
    expect(quote.lines).toMatchObject([{ totalSantim: 50_000_000, listSantim: 57_000_000, changeReason: 'Group discount agreed by the manager' }]);
    await post(hanan.cookie, `/${reference}/price`, { amountBirr: listedTotal }).expect(200); // the list price needs no reason
    expect((await prisma.quote.findFirstOrThrow({ where: { booking: { reference } }, orderBy: { version: 'desc' } })).lines).toMatchObject([{ totalSantim: 57_000_000, listSantim: 57_000_000 }]);

    // Taking the departure away; a booking without one has no list and takes any price.
    booking = (await post(hanan.cookie, `/${reference}/departure`, { departureId: null }).expect(200)).body;
    expect([booking.departure, booking.priceList]).toEqual([null, null]);
    await post(hanan.cookie, `/${reference}/price`, { amountBirr: 1234 }).expect(200);
    expect(booking.timeline.filter((event: { data: { departure?: unknown } | null }) => event.data && 'departure' in event.data)).toHaveLength(2);
  });

  it('ticks that the customer was contacted from the booking page, and Today counts only the requests nobody has contacted yet', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const { reference } = await create(hanan.cookie);
    const price = async () => (await get(hanan.cookie, '/today').expect(200)).body.stats.price.count as number;
    expect(await price()).toBe(1);
    expect((await get(hanan.cookie, `/${reference}`)).body).toMatchObject({ contactedAt: null, contactedVia: null, contactedBy: null, preferred: null });

    expect((await post(hanan.cookie, `/${reference}/contacted`, { via: 'pigeon' })).status).toBe(400);
    const done = (await post(selam.cookie, `/${reference}/contacted`, { via: 'telegram' }).expect(200)).body;
    expect(done).toMatchObject({ contactedVia: 'telegram', contactedBy: { name: 'Test selam' }, stage: 'new_request' });
    expect(done.timeline.at(-1)).toMatchObject({ type: 'call', who: { name: 'Test selam' }, data: { contacted: true, via: 'telegram' } });
    expect(await price()).toBe(0); // no longer waiting for a first contact
    expect((await get(hanan.cookie, '').expect(200)).body.items[0]).toMatchObject({ reference, contacted: true, waitingMinutes: null });

    // The tick can be taken back, and a closed booking cannot be ticked.
    const undone = (await post(hanan.cookie, `/${reference}/contacted`, { done: false }).expect(200)).body;
    expect(undone).toMatchObject({ contactedAt: null, contactedVia: null, contactedBy: null });
    expect(undone.timeline.at(-1)).toMatchObject({ type: 'note', data: { contacted: false } });
    expect(await price()).toBe(1);
    await post(hanan.cookie, `/${reference}/lost`, { reason: 'other' }).expect(200);
    expect((await post(hanan.cookie, `/${reference}/contacted`, {})).body.error).toBe('not_open');
  });

  it('shows a request that came from the website, and never a price on a public answer', async () => {
    const hanan = await person('hanan', 'staff');
    const reference = (await request(server).post('/api/public/requests').send({ service: 'flights', details: 'Addis Ababa to Jeddah', name: 'Hawa', phone: phone(), consent: true }).expect(201)).body.reference as string;
    const booking = (await get(hanan.cookie, `/${reference}`).expect(200)).body;
    expect(booking).toMatchObject({ stage: 'new_request', service: 'flight', source: 'web', assignee: null, travelers: [] });
    expect(booking.waitingMinutes).toBe(0);
    await post(hanan.cookie, `/${reference}/assign`).expect(200);
    expect((await get(hanan.cookie, '?view=mine').expect(200)).body.total).toBe(1);
  });
});
