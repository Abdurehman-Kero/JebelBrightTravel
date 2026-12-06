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

// The Staff Portal's Inbox: a request sent from the website shows up for the CEO and for every member of staff, who can take it, record
// the price they sent, or close it as lost.
describe('Inbox (e2e)', () => {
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
  const get = (cookie: string, path: string) => request(server).get(`/api/staff/inbox${path}`).set('Cookie', cookie);
  const post = (cookie: string, path: string) => request(server).post(`/api/staff/inbox/${path}`).set('Cookie', cookie);
  /** A request sent from the website, the way a visitor does it. */
  const ask = async (service = 'umrah', details = 'Standard Umrah, 3 adults') =>
    (await request(server).post('/api/public/requests').send({ service, details, name: 'Abdi Hassan', phone: `+2519${String(++counter).padStart(8, '0')}`, language: 'om', callTime: 'evening', consent: true }).expect(201)).body.reference as string;
  const idOf = async (reference: string) => (await prisma.booking.findUniqueOrThrow({ where: { reference } })).id;

  it('is for everyone who signs in, whatever areas they have, and nobody else', async () => {
    await request(server).get('/api/staff/inbox').expect(401);
    for (const who of [await person('ceo', 'admin', []), await person('plain', 'staff'), await person('bare', 'staff', [])]) {
      expect((await get(who.cookie, '').expect(200)).body.counts).toBeDefined();
      await get(who.cookie, '/counts').expect(200);
    }
  });

  it('shows a request from the website to the CEO and to staff, oldest first, with what the customer asked', async () => {
    const ceo = await person('ceo', 'admin', []);
    const staff = await person('plain', 'staff', []);
    const first = await ask('umrah', 'Standard Umrah, 3 adults');
    await new Promise((resolve) => setTimeout(resolve, 20));
    const second = await ask('flights', 'Addis Ababa to Jeddah, 12 January');
    await ask('hajj', 'Hajj pre-registration, 2 people');

    for (const who of [ceo, staff]) {
      const { body } = await get(who.cookie, '').expect(200);
      expect(body.tab).toBe('price');
      expect(body.counts).toEqual({ price: 2, hajj: 1, followup: 0, messages: 0, sent: 0, waiting: 3 });
      expect(body.items.map((item: { reference: string }) => item.reference)).toEqual([first, second]);
      expect(body.items[0]).toMatchObject({ kind: 'request', service: 'umrah', name: 'Abdi Hassan', language: 'om', source: 'web', summary: 'Standard Umrah, 3 adults', callTime: 'evening', preferred: 'call', contactedAt: null, contactedVia: null, contactedBy: null, assignee: null, totalSantim: null, waitingMinutes: 0 });
      expect(body.items[0].phone).toMatch(/^\+2519\d{8}$/);
    }
    expect((await get(staff.cookie, '?tab=hajj').expect(200)).body.items).toHaveLength(1);
    expect((await get(staff.cookie, '?tab=nonsense')).status).toBe(400);
  });

  it('moves a request to "Contacted" when staff tick that they reached the customer, and back when they take the tick away', async () => {
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const reference = await ask('umrah', 'Umrah for two');
    const id = await idOf(reference);
    expect((await get(hanan.cookie, '').expect(200)).body.counts).toMatchObject({ price: 1, followup: 0, waiting: 1 });

    for (const bad of [{ via: 'pigeon' }, { done: 'yes' }]) expect((await post(hanan.cookie, `requests/${id}/contacted`).send(bad)).status, JSON.stringify(bad)).toBe(400);
    const done = (await post(hanan.cookie, `requests/${id}/contacted`).send({ via: 'whatsapp' }).expect(200)).body;
    expect(done).toMatchObject({ reference, contactedVia: 'whatsapp', contactedBy: { id: hanan.id }, assignee: { id: hanan.id } }); // an unassigned request becomes the one who reached out
    expect(done.contactedAt).toBeTruthy();

    // It no longer waits (the badge), it is in its own list, and everybody sees who did it and how.
    const after = (await get(selam.cookie, '').expect(200)).body;
    expect(after.counts).toEqual({ price: 0, hajj: 0, followup: 1, messages: 0, sent: 0, waiting: 0 });
    expect(after.items).toEqual([]);
    expect((await get(selam.cookie, '?tab=followup').expect(200)).body.items[0]).toMatchObject({ reference, contactedVia: 'whatsapp', contactedBy: { name: 'Test hanan' } });
    const row = await prisma.booking.findUniqueOrThrow({ where: { id }, include: { timeline: { orderBy: { createdAt: 'asc' } } } });
    expect(row.timeline.at(-1)).toMatchObject({ type: 'call', actorId: hanan.id, data: { contacted: true, via: 'whatsapp' } });
    expect(await prisma.auditLog.count({ where: { action: 'booking.contacted' } })).toBe(1);

    // A request that was contacted can still get its price, or be closed.
    expect((await post(selam.cookie, `requests/${id}/price`).send({ amountBirr: 1000 }).expect(200)).body.reference).toBe(reference);

    // Taking the tick away puts a request back where it was.
    const other = await idOf(await ask());
    await post(hanan.cookie, `requests/${other}/contacted`).send({ via: 'call' }).expect(200);
    const undone = (await post(selam.cookie, `requests/${other}/contacted`).send({ done: false }).expect(200)).body;
    expect(undone).toMatchObject({ contactedAt: null, contactedVia: null, contactedBy: null });
    expect((await get(hanan.cookie, '').expect(200)).body.counts).toMatchObject({ price: 1, followup: 0 });
    expect((await post(hanan.cookie, 'requests/00000000-0000-4000-8000-000000000000/contacted').send({})).status).toBe(404);

    // A closed request cannot be ticked.
    await post(hanan.cookie, `requests/${other}/lost`).send({ reason: 'no_answer' }).expect(200);
    expect((await post(hanan.cookie, `requests/${other}/contacted`).send({})).body.error).toBe('not_open');
  });

  it('lets a member of staff take a request; others cannot take it, the CEO can', async () => {
    const ceo = await person('ceo', 'admin', []);
    const hanan = await person('hanan', 'staff');
    const selam = await person('selam', 'staff');
    const reference = await ask();
    const id = await idOf(reference);
    const taken = (await post(hanan.cookie, `requests/${id}/take`).expect(200)).body;
    expect(taken.assignee).toEqual({ id: hanan.id, name: 'Test hanan' });
    await post(hanan.cookie, `requests/${id}/take`).expect(200); // again: nothing new
    const refused = await post(selam.cookie, `requests/${id}/take`);
    expect([refused.status, refused.body.error]).toEqual([400, 'taken']);
    expect((await post(ceo.cookie, `requests/${id}/take`).expect(200)).body.assignee.id).toBe(ceo.id);
    expect(await prisma.timelineEvent.count({ where: { bookingId: id, type: 'assignment' } })).toBe(2);
    expect(await prisma.auditLog.count({ where: { action: 'inbox.request_taken' } })).toBe(2);
    expect((await post(hanan.cookie, 'requests/00000000-0000-4000-8000-000000000000/take')).status).toBe(404);
  });

  it('records a price that was sent: a quote, the stage "price sent", the booking is the sender\'s, and it moves to the Price sent list', async () => {
    const staff = await person('hanan', 'staff');
    const reference = await ask();
    const id = await idOf(reference);
    for (const bad of [{}, { amountBirr: 0 }, { amountBirr: -1 }, { amountBirr: 10.005 }, { amountBirr: 'a lot' }]) expect((await post(staff.cookie, `requests/${id}/price`).send(bad)).status, JSON.stringify(bad)).toBe(400);

    const done = (await post(staff.cookie, `requests/${id}/price`).send({ amountBirr: 555000.5 }).expect(200)).body;
    expect(done).toMatchObject({ reference, totalSantim: 55_500_050, assignee: { id: staff.id } });
    const booking = await prisma.booking.findUniqueOrThrow({ where: { id }, include: { quotes: true, timeline: { orderBy: { createdAt: 'asc' } } } });
    expect(booking).toMatchObject({ stage: 'price_sent', totalSantim: 55_500_050n, assigneeId: staff.id });
    expect(booking.priceSentAt).not.toBeNull();
    expect(booking.quotes).toHaveLength(1);
    expect(booking.quotes[0]).toMatchObject({ status: 'sent', totalSantim: 55_500_050n, sentById: staff.id });
    expect(booking.quotes[0]!.validUntil.getTime()).toBeGreaterThan(Date.now() + 40 * 3_600_000); // the service's quote validity (48 hours)
    expect(booking.timeline.map((event) => event.type)).toEqual(['created', 'quote', 'stage_change']);
    expect(booking.timeline.find((event) => event.type === 'quote')!.visibleToCustomer).toBe(false);

    const body = (await get(staff.cookie, '').expect(200)).body;
    expect(body.counts).toMatchObject({ price: 0, sent: 1, waiting: 0 });
    expect((await get(staff.cookie, '?tab=sent').expect(200)).body.items[0]).toMatchObject({ reference, totalSantim: 55_500_050 });
    const again = await post(staff.cookie, `requests/${id}/price`).send({ amountBirr: 1 });
    expect([again.status, again.body.error]).toEqual([400, 'not_open']);
  });

  it('lets two people send the price at the same moment: one wins, and there is one quote', async () => {
    const a = await person('a', 'staff');
    const b = await person('b', 'staff');
    const id = await idOf(await ask());
    const answers = await Promise.all([post(a.cookie, `requests/${id}/price`).send({ amountBirr: 100 }), post(b.cookie, `requests/${id}/price`).send({ amountBirr: 200 })]);
    expect(answers.map((answer) => answer.status).sort((a, b) => a - b)).toEqual([200, 400]);
    expect(await prisma.quote.count({ where: { bookingId: id } })).toBe(1);
  });

  it('closes a request as lost with a reason, from the waiting list or after the price, and then it is closed for good', async () => {
    const staff = await person('hanan', 'staff');
    const fresh = await idOf(await ask());
    const priced = await idOf(await ask());
    await post(staff.cookie, `requests/${priced}/price`).send({ amountBirr: 1000 }).expect(200);
    for (const bad of [{}, { reason: 'because' }]) expect((await post(staff.cookie, `requests/${fresh}/lost`).send(bad)).status).toBe(400);
    await post(staff.cookie, `requests/${fresh}/lost`).send({ reason: 'no_answer' }).expect(200);
    await post(staff.cookie, `requests/${priced}/lost`).send({ reason: 'price_too_high' }).expect(200);
    expect(await prisma.booking.findUniqueOrThrow({ where: { id: fresh } })).toMatchObject({ stage: 'lost', lostReason: 'no_answer' });
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: priced } })).closedAt).not.toBeNull();
    expect((await get(staff.cookie, '').expect(200)).body.counts).toMatchObject({ price: 0, sent: 0 });
    const twice = await post(staff.cookie, `requests/${fresh}/lost`).send({ reason: 'other' });
    expect([twice.status, twice.body.error]).toEqual([400, 'not_open']);
    expect((await post(staff.cookie, `requests/${fresh}/take`)).body.error).toBe('not_open');
    expect((await post(staff.cookie, 'requests/00000000-0000-4000-8000-000000000000/lost').send({ reason: 'other' })).status).toBe(404);
    expect(await prisma.auditLog.count({ where: { action: 'inbox.request_lost' } })).toBe(2);
  });

  it('lists the messages people sent and lets staff mark them handled', async () => {
    const staff = await person('hanan', 'staff');
    const message = await prisma.enquiry.create({ data: { name: 'Hawa Usman', phone: '+251910000102', serviceKey: 'visa', message: 'Do you do Dubai visas?', language: 'am' } });
    const { body } = await get(staff.cookie, '?tab=messages').expect(200);
    expect(body.counts).toMatchObject({ messages: 1, waiting: 1 });
    expect(body.items[0]).toMatchObject({ id: message.id, kind: 'message', name: 'Hawa Usman', service: 'visa', summary: 'Do you do Dubai visas?' });
    await post(staff.cookie, `messages/${message.id}/handled`).expect(200);
    expect((await get(staff.cookie, '?tab=messages').expect(200)).body.items).toHaveLength(0);
    expect((await post(staff.cookie, `messages/${message.id}/handled`)).body.error).toBe('not_open');
  });
});
