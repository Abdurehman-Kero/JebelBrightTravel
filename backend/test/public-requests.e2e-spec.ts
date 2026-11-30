import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { isBookingReference } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

// The website's "Ask for your price" form: what it may send, what it creates for the staff Inbox, and how it defends itself.
describe('Public requests (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;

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
  });
  afterEach(async () => {
    await app.close();
  });

  const good = { service: 'umrah', details: 'Standard Umrah on 12 January, 3 adults', name: ' Abdi Hassan ', phone: '0912 289 996', email: '', language: 'om', callTime: 'evening', consent: true };
  const send = (body: Record<string, unknown>) => request(server).post('/api/public/requests').send(body);

  it('keeps how the visitor wants to be reached (a call by default, WhatsApp or Telegram), and refuses anything else', async () => {
    const body = (extra: Record<string, unknown>) => ({ service: 'umrah', details: 'Umrah for two', name: 'Hawa', phone: `+2519${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`, consent: true, ...extra });
    const stored = async (reference: string) => ((await prisma.booking.findUniqueOrThrow({ where: { reference } })).details as { preferred?: string }).preferred;
    expect(await stored((await send(body({})).expect(201)).body.reference)).toBe('call');
    expect(await stored((await send(body({ preferred: 'whatsapp' })).expect(201)).body.reference)).toBe('whatsapp');
    expect(await stored((await send(body({ preferred: 'telegram' })).expect(201)).body.reference)).toBe('telegram');
    expect((await send(body({ preferred: 'carrier pigeon' }))).status).toBe(400);
  });

  it('stores a request as a new booking request for a new customer, with the first step of its history, and answers with the reference', async () => {
    const response = await send(good).expect(201);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.reference).toMatch(/^JB-\d{2}-\d{6}$/);
    expect(isBookingReference(response.body.reference)).toBe(true);

    const booking = await prisma.booking.findUniqueOrThrow({ where: { reference: response.body.reference }, include: { customer: true, timeline: true } });
    expect(booking).toMatchObject({ serviceKey: 'umrah', saleMode: 'package', stage: 'new_request', source: 'web', language: 'om', assigneeId: null, totalSantim: null });
    expect(booking.details).toEqual({ summary: 'Standard Umrah on 12 January, 3 adults', callTime: 'evening', preferred: 'call', via: 'website' });
    expect(booking.customer).toMatchObject({ name: 'Abdi Hassan', phone: '+251912289996', email: null, language: 'om', source: 'web' });
    expect(booking.customer.consentAt).not.toBeNull();
    expect(booking.timeline).toHaveLength(1);
    expect(booking.timeline[0]).toMatchObject({ type: 'created', visibleToCustomer: true });
    expect(Date.now() - booking.requestReceivedAt.getTime()).toBeLessThan(10_000);
  });

  it('turns the form\'s service words into the database services, and Hajj into a pre-registration', async () => {
    const expected = { umrah: ['umrah', 'package'], hajj: ['hajj', 'preregistration'], flights: ['flight', 'price_request'], visas: ['visa', 'application'], tours: ['tour', 'package'], hotels: ['hotel', 'enquiry'], transport: ['transport', 'enquiry'] } as const;
    for (const [service, [key, mode]] of Object.entries(expected)) {
      const { body } = await send({ ...good, service, phone: `+2519${String(Object.keys(expected).indexOf(service) + 1).padStart(8, '0')}` }).expect(201);
      expect(await prisma.booking.findUniqueOrThrow({ where: { reference: body.reference } }), service).toMatchObject({ serviceKey: key, saleMode: mode });
    }
  });

  it('knows a customer by phone number: a second request adds a booking, keeps the name staff have, and fills what was missing', async () => {
    await send(good).expect(201);
    await prisma.customer.update({ where: { phone: '+251912289996' }, data: { name: 'Abdi Hassan (staff)' } });
    await send({ ...good, name: 'Someone Else', phone: '+251 91 228 9996', email: 'abdi@example.com', language: 'en' }).expect(201);
    expect(await prisma.customer.count()).toBe(1);
    expect(await prisma.customer.findFirstOrThrow()).toMatchObject({ name: 'Abdi Hassan (staff)', email: 'abdi@example.com', language: 'en' });
    expect(await prisma.booking.count()).toBe(2);
  });

  it('refuses what is not a request: no agreement, a bad phone, empty or too long text, an unknown service, a bad email or language', async () => {
    const bad: Record<string, unknown>[] = [
      { consent: false },
      { consent: undefined },
      { phone: 'call me' },
      { phone: '+251 91 228 99' },
      { phone: '' },
      { details: '   ' },
      { details: 'x'.repeat(2001) },
      { name: '' },
      { service: 'cruises' },
      { email: 'not-an-email' },
      { language: 'xx' },
      { callTime: 'midnight' },
    ];
    for (const change of bad) expect((await send({ ...good, ...change })).status, JSON.stringify(change)).toBe(400);
    expect(await prisma.booking.count()).toBe(0);
    expect(await prisma.customer.count()).toBe(0);
  });

  it('quietly drops a request that fills the hidden trap field: it looks like it worked and stores nothing', async () => {
    const response = await send({ ...good, website: 'http://spam.example' }).expect(201);
    expect(response.body.reference).toBe('JB-00-000000');
    expect(await prisma.booking.count()).toBe(0);
    expect(await prisma.customer.count()).toBe(0);
  });

  it('refuses the sixth request from one phone number within an hour, and lets other numbers through', async () => {
    for (let index = 0; index < 5; index += 1) await send(good).expect(201);
    const sixth = await send(good);
    expect([sixth.status, sixth.body.error]).toEqual([429, 'too_many_requests']);
    await send({ ...good, phone: '+251911000111' }).expect(201);
    expect(await prisma.booking.count({ where: { customer: { phone: '+251912289996' } } })).toBe(5);
  });

  it('needs no sign-in, and shows nothing about other requests', async () => {
    const response = await send(good).expect(201);
    expect(Object.keys(response.body)).toEqual(['reference']);
  });
});
