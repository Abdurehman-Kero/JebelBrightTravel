import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { createBookingReference, type BookingStage, type StaffArea, type StaffRole } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });
const DAY = 86_400_000;
const day = (offset: number) => new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()) + offset * DAY);
const iso = (date: Date) => date.toISOString().slice(0, 10);

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

// The areas of the Staff Portal that work on the booking tables: Customers, Umrah & Hajj, Payments, Reports. Who may open each, what it
// shows and what staff can do there.
describe('The back office areas (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let phoneCounter = 0;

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
    await runSeed(prisma, { sample: false }); // the services (and the levels); each test makes the bookings it needs
    phoneCounter = 0;
  });
  afterEach(async () => {
    await app.close();
  });

  async function person(name: string, role: StaffRole, areas?: StaffArea[]) {
    const email = `${name}@jebel.test`;
    const user = await prisma.staffUser.create({ data: { name: `Test ${name}`, email, role, ...(areas ? { areas } : {}), credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    const cookie = sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200));
    return { cookie, id: user.id };
  }
  const get = (cookie: string, path: string) => request(server).get(`/api/staff/${path}`).set('Cookie', cookie);
  const post = (cookie: string, path: string) => request(server).post(`/api/staff/${path}`).set('Cookie', cookie);
  const patch = (cookie: string, path: string) => request(server).patch(`/api/staff/${path}`).set('Cookie', cookie);

  const newCustomer = (name = 'Abdi Hassan') => prisma.customer.create({ data: { name, phone: `+25191${String(++phoneCounter).padStart(7, '0')}`, email: `${name.split(' ')[0]!.toLowerCase()}@example.test`, language: 'om' } });
  const newBooking = async (data: { customerId?: string; stage?: BookingStage; totalSantim?: bigint | null; serviceKey?: 'umrah' | 'visa' | 'flight'; departureId?: string; packageId?: string; requestReceivedAt?: Date; priceSentAt?: Date | null; lostReason?: 'price_too_high' | 'no_answer' | null; assigneeId?: string } = {}) => {
    const customerId = data.customerId ?? (await newCustomer(`Customer ${phoneCounter + 1}`)).id;
    return prisma.booking.create({
      data: {
        reference: createBookingReference(),
        serviceKey: data.serviceKey ?? 'umrah',
        saleMode: 'package',
        customerId,
        stage: data.stage ?? 'confirmed',
        totalSantim: data.totalSantim === undefined ? 10_000_000n : data.totalSantim,
        departureId: data.departureId,
        packageId: data.packageId,
        requestReceivedAt: data.requestReceivedAt,
        priceSentAt: data.priceSentAt,
        lostReason: data.lostReason ?? (data.stage === 'lost' ? 'other' : null),
        assigneeId: data.assigneeId,
      },
    });
  };
  const level = () => prisma.package.findUniqueOrThrow({ where: { slug: 'umrah-standard' } });
  const newDeparture = async (offset: number, extra: { capacity?: number; seatsSold?: number } = {}) =>
    prisma.departure.create({ data: { packageId: (await level()).id, departureDate: day(offset), returnDate: day(offset + 14), capacity: extra.capacity ?? 40, seatsSold: extra.seatsSold ?? 0, hotelDistanceM: 600, includes: ['visa', 'flights'] } });

  describe('who may open what', () => {
    it('is the area of each screen: the CEO opens all, staff only what the CEO switched on, nobody signed out', async () => {
      const ceo = await person('ceo', 'admin', []);
      const staff = await person('plain', 'staff'); // the default areas: Customers, Umrah & Hajj and Website
      const payments = await person('cashier', 'staff', ['payments']);
      const reports = await person('analyst', 'staff', ['reports']);
      const paths = ['customers', 'umrah-hajj/departures', 'payments', 'reports'] as const;
      for (const path of paths) await request(server).get(`/api/staff/${path}`).expect(401);
      for (const path of paths) expect((await get(ceo.cookie, path)).status, `ceo ${path}`).toBe(200);
      expect(await Promise.all(paths.map(async (path) => (await get(staff.cookie, path)).status))).toEqual([200, 200, 403, 403]);
      expect(await Promise.all(paths.map(async (path) => (await get(payments.cookie, path)).status))).toEqual([403, 403, 200, 403]);
      expect(await Promise.all(paths.map(async (path) => (await get(reports.cookie, path)).status))).toEqual([403, 403, 403, 200]);
      expect((await get(staff.cookie, 'payments')).body.error).toBe('no_access');
      expect((await get(staff.cookie, 'reports/bookings.csv')).status).toBe(403);
      expect((await get(staff.cookie, 'umrah-hajj/departures/00000000-0000-4000-8000-000000000000/manifest.csv')).status).toBe(404); // allowed in, but there is no such departure
      expect((await get(payments.cookie, 'umrah-hajj/departures/00000000-0000-4000-8000-000000000000/manifest.csv')).status).toBe(403);
    });
  });

  describe('Customers', () => {
    it('lists customers 25 to a page, newest activity first, and finds them by name, email or part of the phone number', async () => {
      const staff = await person('plain', 'staff');
      const abdi = await newCustomer('Abdi Hassan');
      await newCustomer('Hawa Usman');
      for (let index = 0; index < 26; index += 1) await newCustomer(`Filler ${index}`);
      await newBooking({ customerId: abdi.id });
      const first = (await get(staff.cookie, 'customers').expect(200)).body;
      expect(first).toMatchObject({ total: 28, page: 1, pageSize: 25 });
      expect(first.items).toHaveLength(25);
      expect((await get(staff.cookie, 'customers?page=2').expect(200)).body.items).toHaveLength(3);
      const byName = (await get(staff.cookie, 'customers?q=abdi').expect(200)).body;
      expect(byName.items.map((item: { name: string }) => item.name)).toEqual(['Abdi Hassan']);
      expect(byName.items[0]).toMatchObject({ phone: abdi.phone, bookingCount: 1, travelerCount: 0, language: 'om' });
      expect(byName.items[0].lastBooking).toMatchObject({ serviceKey: 'umrah', stage: 'confirmed' });
      expect((await get(staff.cookie, `customers?q=${abdi.phone.slice(-5)}`).expect(200)).body.items.map((item: { id: string }) => item.id)).toContain(abdi.id);
      expect((await get(staff.cookie, 'customers?q=abdi%40example').expect(200)).body.total).toBe(1);
      expect((await get(staff.cookie, 'customers?q=nobody-here').expect(200)).body).toMatchObject({ total: 0, items: [] });
      expect((await get(staff.cookie, 'customers?page=0')).status).toBe(400);
    });

    it('shows one customer with the travelers and their passport warnings, and every booking with what was paid', async () => {
      const staff = await person('plain', 'staff');
      const customer = await newCustomer('Abdi Hassan');
      const traveler = (fullName: string, passportNumber: string | null, expiry: Date | null) => prisma.traveler.create({ data: { customerId: customer.id, fullName, passportNumber, passportExpiry: expiry, gender: 'male' } });
      await traveler('Fine Passport', 'EP1111111', day(900));
      await traveler('Ends Soon', 'EP2222222', day(60));
      await traveler('Already Ended', 'EP3333333', day(-1));
      await traveler('No Passport Yet', null, null);
      const departure = await newDeparture(30);
      const booking = await newBooking({ customerId: customer.id, totalSantim: 55_500_000n, departureId: departure.id, packageId: departure.packageId });
      await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 18_500_000n, method: 'bank_transfer', status: 'verified' } });
      await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 9_000_000n, method: 'cash', status: 'submitted' } }); // not verified: not counted as paid

      const detail = (await get(staff.cookie, `customers/${customer.id}`).expect(200)).body;
      expect(detail).toMatchObject({ name: 'Abdi Hassan', phone: customer.phone, language: 'om' });
      expect(detail.travelers.map((entry: { fullName: string; passport: string }) => [entry.fullName, entry.passport])).toEqual([['Fine Passport', 'ok'], ['Ends Soon', 'expiring'], ['Already Ended', 'expired'], ['No Passport Yet', 'missing']]);
      expect(detail.bookings).toEqual([
        expect.objectContaining({ reference: booking.reference, service: 'umrah', stage: 'confirmed', totalSantim: 55_500_000, paidSantim: 18_500_000, departureDate: iso(day(30)), package: expect.objectContaining({ en: 'Standard Umrah' }) }),
      ]);
      expect((await get(staff.cookie, 'customers/00000000-0000-4000-8000-000000000000')).status).toBe(404);
      expect((await get(staff.cookie, 'customers/not-an-id')).status).toBe(400);
    });

    it('lets staff correct a customer, writes only the names of the changed fields to the audit log, and never changes the phone number', async () => {
      const staff = await person('plain', 'staff');
      const customer = await newCustomer('Abdi Hasan');
      const changed = (await patch(staff.cookie, `customers/${customer.id}`).send({ name: ' Abdi Hassan ', email: '', language: 'ar', city: 'Addis Ababa', notes: 'Prefers calls after 5 pm', phone: '+251911999999' }).expect(200)).body;
      expect(changed).toMatchObject({ name: 'Abdi Hassan', email: null, language: 'ar', city: 'Addis Ababa', notes: 'Prefers calls after 5 pm', phone: customer.phone });
      const log = await prisma.auditLog.findMany({ where: { entity: 'customer' } });
      expect(log).toHaveLength(1);
      expect(log[0]).toMatchObject({ action: 'customer.updated', entityId: customer.id, actorId: staff.id });
      expect(log[0]!.summary).toEqual({ fields: ['name', 'email', 'language', 'city', 'notes'] });
      expect(JSON.stringify(log[0]!.summary)).not.toContain('Prefers'); // notes are private

      await patch(staff.cookie, `customers/${customer.id}`).send({ name: 'Abdi Hassan' }).expect(200); // nothing changed: no new log line
      expect(await prisma.auditLog.count({ where: { entity: 'customer' } })).toBe(1);
      await patch(staff.cookie, `customers/${customer.id}`).send({ notes: '' }).expect(200);
      expect((await prisma.customer.findUniqueOrThrow({ where: { id: customer.id } })).notes).toBeNull();

      for (const bad of [{}, { name: '' }, { email: 'not-an-email' }, { language: 'xx' }, { notes: 'x'.repeat(4001) }]) expect((await patch(staff.cookie, `customers/${customer.id}`).send(bad)).status, JSON.stringify(bad).slice(0, 40)).toBe(400);
      expect((await patch(staff.cookie, 'customers/00000000-0000-4000-8000-000000000000').send({ name: 'X' })).status).toBe(404);
      const without = await person('nocustomers', 'staff', ['website']);
      expect((await patch(without.cookie, `customers/${customer.id}`).send({ name: 'Hacked' })).status).toBe(403);
      expect((await prisma.customer.findUniqueOrThrow({ where: { id: customer.id } })).name).toBe('Abdi Hassan');
    });
  });

  describe('Umrah & Hajj', () => {
    /** An upcoming departure with two bookings (one with two travelers) and one lost booking that must not count. */
    async function fixture() {
      const departure = await newDeparture(20, { capacity: 40, seatsSold: 3 });
      const make = async (stage: BookingStage, travelers: { name: string; passport: string | null; expiry: Date | null; docs: 'missing' | 'received' | 'verified'; visa: 'not_needed' | 'preparing' | 'approved'; ticket: 'not_needed' | 'pending' | 'issued'; room?: 'quad' | 'double' }[]) => {
        const booking = await newBooking({ stage, departureId: departure.id, packageId: departure.packageId, totalSantim: 20_000_000n });
        for (const entry of travelers) {
          const row = await prisma.traveler.create({ data: { fullName: entry.name, passportNumber: entry.passport, passportExpiry: entry.expiry, gender: 'male', dateOfBirth: new Date('1990-05-01T00:00:00Z'), nationality: 'ET' } });
          await prisma.bookingTraveler.create({ data: { bookingId: booking.id, travelerId: row.id, documentsState: entry.docs, visaState: entry.visa, ticketState: entry.ticket, roomType: entry.room ?? null } });
        }
        return booking;
      };
      const ready = await make('confirmed', [
        { name: 'Ready Traveler', passport: 'EP1', expiry: day(900), docs: 'verified', visa: 'approved', ticket: 'issued', room: 'quad' },
        { name: '=cmd|calc', passport: 'EP2', expiry: day(30), docs: 'received', visa: 'preparing', ticket: 'pending', room: 'double' },
      ]);
      const other = await make('in_progress', [{ name: 'Abebe Kebede', passport: null, expiry: null, docs: 'missing', visa: 'not_needed', ticket: 'not_needed' }]);
      await make('lost', [{ name: 'Lost Booking Traveler', passport: 'EP9', expiry: day(900), docs: 'verified', visa: 'approved', ticket: 'issued' }]);
      await prisma.priceOption.createMany({ data: [{ departureId: departure.id, roomType: 'quad', adultSantim: 18_500_000n, childSantim: 15_000_000n, infantSantim: 3_000_000n }, { departureId: departure.id, roomType: 'double', adultSantim: 23_500_000n }] });
      return { departure, ready, other };
    }

    it('lists the coming departures with seats, bookings, travelers and how many are ready, and the past ones on request', async () => {
      const staff = await person('plain', 'staff');
      const { departure } = await fixture();
      const past = await newDeparture(-20);
      const upcoming = (await get(staff.cookie, 'umrah-hajj/departures').expect(200)).body as Record<string, unknown>[];
      expect(upcoming.map((item) => item.id)).toEqual([departure.id]);
      expect(upcoming[0]).toMatchObject({ service: 'umrah', date: iso(day(20)), capacity: 40, seatsSold: 3, seatsLeft: 37, bookings: 2, travelers: 3, readyTravelers: 1 }); // the lost booking is not counted
      expect(upcoming[0]!.level).toMatchObject({ en: 'Standard Umrah' });
      expect(((await get(staff.cookie, 'umrah-hajj/departures?scope=past').expect(200)).body as { id: string }[]).map((item) => item.id)).toEqual([past.id]);
      expect((await get(staff.cookie, 'umrah-hajj/departures?scope=never')).status).toBe(400);
    });

    it('shows a departure with its bookings and travelers (passport, documents, visa, ticket), the internal prices and the flights', async () => {
      const staff = await person('plain', 'staff');
      const { departure, ready } = await fixture();
      const detail = (await get(staff.cookie, `umrah-hajj/departures/${departure.id}`).expect(200)).body;
      expect(detail).toMatchObject({ id: departure.id, service: 'umrah', date: iso(day(20)), returnDate: iso(day(34)), seatsLeft: 37, groupLeaderName: null, outbound: null, readyTravelers: 1 });
      expect(detail.travelers.map((entry: { needs: string[] }) => entry.needs)).toEqual([[], ['passport', 'documents', 'visa', 'ticket'], ['passport', 'documents']]); // what keeps each one from travelling
      expect(detail.bookings.map((booking: { reference: string }) => booking.reference)).toContain(ready.reference);
      expect(detail.bookings).toHaveLength(2);
      expect(detail.bookings.find((booking: { reference: string }) => booking.reference === ready.reference)).toMatchObject({ travelers: 2, totalSantim: 20_000_000, paidSantim: 0, stage: 'confirmed', customer: { name: expect.any(String), phone: expect.stringMatching(/^\+251/) } });
      expect(detail.travelers.map((entry: { fullName: string; passport: string; documents: string; visa: string; ticket: string; roomType: string | null }) => [entry.fullName, entry.passport, entry.documents, entry.visa, entry.ticket, entry.roomType])).toEqual([
        ['Ready Traveler', 'ok', 'verified', 'approved', 'issued', 'quad'],
        ['=cmd|calc', 'expiring', 'received', 'preparing', 'pending', 'double'],
        ['Abebe Kebede', 'missing', 'missing', 'not_needed', 'not_needed', null],
      ]);
      expect(detail.prices).toEqual([{ roomType: 'quad', adultSantim: 18_500_000, childSantim: 15_000_000, infantSantim: 3_000_000 }, { roomType: 'double', adultSantim: 23_500_000, childSantim: null, infantSantim: null }]);
      expect((await get(staff.cookie, 'umrah-hajj/departures/00000000-0000-4000-8000-000000000000')).status).toBe(404);
    });

    it('keeps who leads the group and the flights up to date, and writes it to the audit log', async () => {
      const staff = await person('plain', 'staff');
      const { departure } = await fixture();
      const saved = (await patch(staff.cookie, `umrah-hajj/departures/${departure.id}`).send({ groupLeaderName: ' Sheikh Ahmed ', groupLeaderPhone: '+251911000111', outbound: 'ET 3600 ADD-JED 12 Jan 21:40', flightNotes: 'Group check-in at 18:00' }).expect(200)).body;
      expect(saved).toMatchObject({ groupLeaderName: 'Sheikh Ahmed', groupLeaderPhone: '+251911000111', outbound: 'ET 3600 ADD-JED 12 Jan 21:40', inbound: null, flightNotes: 'Group check-in at 18:00' });
      const more = (await patch(staff.cookie, `umrah-hajj/departures/${departure.id}`).send({ inbound: 'ET 3601 JED-ADD 26 Jan' }).expect(200)).body;
      expect(more).toMatchObject({ outbound: 'ET 3600 ADD-JED 12 Jan 21:40', inbound: 'ET 3601 JED-ADD 26 Jan', groupLeaderName: 'Sheikh Ahmed' }); // the rest is kept
      const cleared = (await patch(staff.cookie, `umrah-hajj/departures/${departure.id}`).send({ groupLeaderPhone: '' }).expect(200)).body;
      expect(cleared.groupLeaderPhone).toBeNull();
      expect((await prisma.auditLog.findMany({ where: { entity: 'departure' } })).map((entry) => entry.action)).toEqual(['departure.ops_updated', 'departure.ops_updated', 'departure.ops_updated']);
      for (const bad of [{}, { groupLeaderName: 'x'.repeat(121) }, { outbound: 'x'.repeat(501) }]) expect((await patch(staff.cookie, `umrah-hajj/departures/${departure.id}`).send(bad)).status).toBe(400);
      expect((await patch(staff.cookie, 'umrah-hajj/departures/00000000-0000-4000-8000-000000000000').send({ groupLeaderName: 'X' })).status).toBe(404);
    });

    it('exports the manifest as a file Excel opens: one line per traveler of a booking that still counts, and no text that runs as a formula', async () => {
      const staff = await person('plain', 'staff');
      const { departure } = await fixture();
      const response = await get(staff.cookie, `umrah-hajj/departures/${departure.id}/manifest.csv`).expect(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toBe(`attachment; filename="manifest-umrah-${iso(day(20))}.csv"`);
      expect(response.headers['cache-control']).toBe('no-store'); // it carries passport numbers
      const text = response.text.replace(/^﻿/, '');
      expect(response.text.startsWith('﻿')).toBe(true);
      const lines = text.trim().split('\r\n');
      expect(lines[0]).toBe('No,Booking,Full name,Gender,Date of birth,Nationality,Passport number,Passport expiry,Room,Documents,Visa,Ticket');
      expect(lines).toHaveLength(4); // the header and three travelers; the lost booking's traveler is not on the list
      expect(lines[1]).toMatch(/^1,JB-\d{2}-\d{6},Ready Traveler,male,1990-05-01,ET,EP1,\d{4}-\d{2}-\d{2},quad,verified,approved,issued$/);
      expect(text).toContain("'=cmd|calc"); // defused
      expect(text).not.toContain('Lost Booking Traveler');
    });
  });

  describe('Payments', () => {
    async function pending(amountBirr: number, recordedBy: string, method: 'bank_transfer' | 'cash' = 'bank_transfer') {
      const booking = await newBooking({ stage: 'pending_payment', totalSantim: 10_000_000n });
      const payment = await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: BigInt(Math.round(amountBirr * 100)), method, status: 'submitted', recordedById: recordedBy } });
      return { booking, payment };
    }

    it('records a payment that waits for someone else to verify it, with a step in the booking history and a line in the audit log', async () => {
      const cashier = await person('cashier', 'staff', ['payments']);
      const booking = await newBooking({ stage: 'pending_payment', totalSantim: 10_000_000n });
      const recorded = (await post(cashier.cookie, 'payments').send({ reference: booking.reference.toLowerCase(), amountBirr: 1234.5, method: 'cash', channel: ' Office ', payerName: 'Abdi Hassan', transactionRef: '' }).expect(201)).body;
      expect(recorded).toMatchObject({ reference: booking.reference, amountSantim: 123_450, method: 'cash', channel: 'Office', payerName: 'Abdi Hassan', transactionRef: null, status: 'submitted', recordedBy: 'Test cashier', recordedById: cashier.id });
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).paymentStatus).toBe('unpaid'); // only verified money counts
      expect(await prisma.timelineEvent.findMany({ where: { bookingId: booking.id, type: 'payment' } })).toMatchObject([{ actorId: cashier.id, visibleToCustomer: false, data: { status: 'submitted', amountSantim: 123_450 } }]);
      expect((await prisma.auditLog.findMany({ where: { entity: 'payment' } })).map((entry) => entry.action)).toEqual(['payment.recorded']);
    });

    it('refuses a payment for a booking that does not exist or is closed, and amounts that are not money', async () => {
      const cashier = await person('cashier', 'staff', ['payments']);
      const closed = await newBooking({ stage: 'lost' });
      const open = await newBooking({ stage: 'pending_payment' });
      const unknownRef = createBookingReference();
      const unknown = await post(cashier.cookie, 'payments').send({ reference: unknownRef, amountBirr: 100, method: 'cash' });
      expect([unknown.status, unknown.body.error]).toEqual([400, 'unknown_booking']);
      const shut = await post(cashier.cookie, 'payments').send({ reference: closed.reference, amountBirr: 100, method: 'cash' });
      expect([shut.status, shut.body.error]).toEqual([400, 'booking_closed']);
      for (const bad of [{ reference: 'nope' }, { amountBirr: 0 }, { amountBirr: -5 }, { amountBirr: 10.005 }, { amountBirr: 1e9 }, { method: 'barter' }, { payerName: 'x'.repeat(121) }]) {
        expect((await post(cashier.cookie, 'payments').send({ reference: open.reference, amountBirr: 100, method: 'cash', ...bad })).status, JSON.stringify(bad)).toBe(400);
      }
      expect(await prisma.payment.count()).toBe(0);
    });

    it('lets another person verify it: the payment is verified, the booking becomes partly paid and then paid, and the history says so', async () => {
      const ceo = await person('ceo', 'admin', []);
      const cashier = await person('cashier', 'staff', ['payments']);
      const booking = await newBooking({ stage: 'pending_payment', totalSantim: 10_000_000n });
      const first = await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 4_000_000n, method: 'bank_transfer', status: 'submitted', recordedById: cashier.id } });
      const second = await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 6_000_000n, method: 'cash', status: 'submitted', recordedById: cashier.id } });

      const verified = (await post(ceo.cookie, `payments/${first.id}/verify`).expect(200)).body;
      expect(verified).toMatchObject({ status: 'verified', verifiedBy: 'Test ceo', amountSantim: 4_000_000 });
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).paymentStatus).toBe('partly_paid');
      await post(ceo.cookie, `payments/${second.id}/verify`).expect(200);
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).paymentStatus).toBe('paid');
      expect((await prisma.timelineEvent.findMany({ where: { bookingId: booking.id, type: 'payment' }, orderBy: { createdAt: 'asc' } })).map((event) => (event.data as { status: string }).status)).toEqual(['verified', 'verified']);
      expect((await prisma.auditLog.findMany({ where: { entity: 'payment' }, orderBy: { createdAt: 'asc' } })).map((entry) => [entry.action, entry.summary])).toEqual([['payment.verified', { paymentStatus: 'partly_paid' }], ['payment.verified', { paymentStatus: 'paid' }]]);
    });

    it('never lets someone verify what they recorded themselves, nor check a payment twice', async () => {
      const ceo = await person('ceo', 'admin', []);
      const cashier = await person('cashier', 'staff', ['payments']);
      const mine = await pending(50, cashier.id);
      const own = await post(cashier.cookie, `payments/${mine.payment.id}/verify`);
      expect([own.status, own.body.error]).toEqual([400, 'own_payment']);
      expect((await prisma.payment.findUniqueOrThrow({ where: { id: mine.payment.id } })).status).toBe('submitted');
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: mine.booking.id } })).paymentStatus).toBe('unpaid');

      await post(ceo.cookie, `payments/${mine.payment.id}/verify`).expect(200);
      const twice = await post(ceo.cookie, `payments/${mine.payment.id}/verify`);
      expect([twice.status, twice.body.error]).toEqual([400, 'not_submitted']);
      expect((await post(ceo.cookie, `payments/${mine.payment.id}/reject`).send({ reason: 'Wrong amount' })).body.error).toBe('not_submitted');
      expect((await post(ceo.cookie, 'payments/00000000-0000-4000-8000-000000000000/verify')).status).toBe(404);
    });

    it('lets two people press Verify at the same moment: exactly one wins and the money is counted once', async () => {
      const first = await person('first', 'staff', ['payments']);
      const second = await person('second', 'staff', ['payments']);
      const cashier = await person('cashier', 'staff', ['payments']);
      const { booking, payment } = await pending(100, cashier.id);
      const answers = await Promise.all([post(first.cookie, `payments/${payment.id}/verify`), post(second.cookie, `payments/${payment.id}/verify`)]);
      expect(answers.map((answer) => answer.status).sort((a, b) => a - b)).toEqual([200, 400]);
      expect(await prisma.timelineEvent.count({ where: { bookingId: booking.id, type: 'payment' } })).toBe(1);
      expect(await prisma.auditLog.count({ where: { action: 'payment.verified' } })).toBe(1);
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).paymentStatus).toBe('partly_paid');
    });

    it('rejects a payment with a reason that stays with it, and the booking is not changed', async () => {
      const ceo = await person('ceo', 'admin', []);
      const cashier = await person('cashier', 'staff', ['payments']);
      const { booking, payment } = await pending(100, cashier.id);
      for (const bad of [{}, { reason: '' }, { reason: 'no' }, { reason: 'x'.repeat(301) }]) expect((await post(ceo.cookie, `payments/${payment.id}/reject`).send(bad)).status).toBe(400);
      const rejected = (await post(ceo.cookie, `payments/${payment.id}/reject`).send({ reason: ' Receipt shows another amount ' }).expect(200)).body;
      expect(rejected).toMatchObject({ status: 'rejected', rejectReason: 'Receipt shows another amount', verifiedBy: 'Test ceo' });
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).paymentStatus).toBe('unpaid');
      expect(await prisma.timelineEvent.findFirstOrThrow({ where: { bookingId: booking.id, type: 'payment' } })).toMatchObject({ text: 'Receipt shows another amount', data: { status: 'rejected' } });
      expect(await prisma.auditLog.count({ where: { action: 'payment.rejected' } })).toBe(1);
    });

    it('lists the payments by status (the queue oldest first) with the counts and what was verified today and this month', async () => {
      const ceo = await person('ceo', 'admin', []);
      const cashier = await person('cashier', 'staff', ['payments']);
      const a = await pending(100, cashier.id);
      await new Promise((resolve) => setTimeout(resolve, 15));
      const b = await pending(250.5, cashier.id, 'cash');
      const c = await pending(40, cashier.id);
      await post(ceo.cookie, `payments/${b.payment.id}/verify`).expect(200);
      await post(ceo.cookie, `payments/${c.payment.id}/reject`).send({ reason: 'Duplicate entry' }).expect(200);

      const queue = (await get(cashier.cookie, 'payments').expect(200)).body;
      expect(queue).toMatchObject({ status: 'submitted', total: 1, page: 1, pageSize: 25 });
      expect(queue.items.map((item: { id: string }) => item.id)).toEqual([a.payment.id]);
      expect(queue.summary.counts).toEqual({ submitted: 1, verified: 1, rejected: 1 });
      expect(queue.summary.today).toEqual({ totalSantim: 25_050, byMethod: { bank_transfer: 0, mobile_money: 0, cash: 25_050, online: 0 } });
      expect(queue.summary.month.totalSantim).toBe(25_050);
      expect(queue.items[0]).toMatchObject({ reference: a.booking.reference, amountSantim: 10_000, recordedBy: 'Test cashier', bookingTotalSantim: 10_000_000 });
      const done = (await get(cashier.cookie, 'payments?status=verified').expect(200)).body;
      expect(done.items.map((item: { id: string }) => item.id)).toEqual([b.payment.id]);
      expect((await get(cashier.cookie, 'payments?status=rejected').expect(200)).body.items[0].rejectReason).toBe('Duplicate entry');
      expect((await get(cashier.cookie, 'payments?status=paid')).status).toBe(400);
    });
  });

  describe('Reports', () => {
    /** Bookings and payments in a fixed month of the past, so the numbers never change with the date. */
    async function march() {
      const when = (iso: string) => new Date(`${iso}T09:00:00Z`);
      const analyst = await person('analyst', 'staff', ['reports']);
      const hanan = await person('hanan', 'staff');
      await newBooking({ stage: 'confirmed', totalSantim: 50_000_000n, requestReceivedAt: when('2025-03-03'), priceSentAt: new Date(when('2025-03-03').getTime() + 30 * 60_000), assigneeId: hanan.id });
      await newBooking({ stage: 'completed', totalSantim: 30_000_000n, requestReceivedAt: when('2025-03-10'), priceSentAt: new Date(when('2025-03-10').getTime() + 10 * 60_000), assigneeId: hanan.id });
      await newBooking({ stage: 'lost', totalSantim: null, requestReceivedAt: when('2025-03-12'), lostReason: 'price_too_high' });
      await newBooking({ stage: 'lost', totalSantim: null, requestReceivedAt: when('2025-03-13'), lostReason: 'price_too_high' });
      await newBooking({ stage: 'new_request', totalSantim: null, requestReceivedAt: when('2025-03-20'), serviceKey: 'visa' });
      await newBooking({ stage: 'confirmed', totalSantim: 5_000_000n, requestReceivedAt: when('2025-02-27'), serviceKey: 'visa' }); // before the period
      const paid = await newBooking({ stage: 'confirmed', totalSantim: 10_000_000n, requestReceivedAt: when('2025-01-05') }); // requested before, paid in March
      await prisma.payment.createMany({
        data: [
          { bookingId: paid.id, amountSantim: 18_500_000n, method: 'bank_transfer', status: 'verified', verifiedAt: when('2025-03-05') },
          { bookingId: paid.id, amountSantim: 2_000_000n, method: 'cash', status: 'verified', verifiedAt: when('2025-03-28') },
          { bookingId: paid.id, amountSantim: 9_999_999n, method: 'cash', status: 'submitted' }, // not verified: not revenue
          { bookingId: paid.id, amountSantim: 1_000_000n, method: 'cash', status: 'verified', verifiedAt: when('2025-04-02') }, // after the period
        ],
      });
      return { analyst, hanan };
    }
    const period = 'from=2025-03-01&to=2025-03-31';

    it('works out the month: requests, what became of them, conversion, time to price, money, by service and by month', async () => {
      const { analyst } = await march();
      const report = (await get(analyst.cookie, `reports?${period}`).expect(200)).body;
      expect(report.period).toEqual({ from: '2025-03-01', to: '2025-03-31' });
      expect(report).toMatchObject({ requests: 5, won: 2, lost: 2, cancelled: 0, open: 1, wonValueSantim: 80_000_000, avgMinutesToPrice: 20 });
      expect(report.conversionRate).toBeCloseTo(0.5);
      expect(report.lostByReason).toEqual({ price_too_high: 2 });
      expect(report.revenue).toEqual({ totalSantim: 20_500_000, byMethod: { bank_transfer: 18_500_000, mobile_money: 0, cash: 2_000_000, online: 0 } });
      expect(report.byService).toEqual([{ service: 'umrah', requests: 4, won: 2, lost: 2, wonValueSantim: 80_000_000 }, { service: 'visa', requests: 1, won: 0, lost: 0, wonValueSantim: 0 }]);
      expect(report.byMonth).toEqual([{ month: '2025-03', requests: 5, won: 2, revenueSantim: 20_500_000 }]);
    });

    it('also tells what is outstanding, how full the coming departures are and who has how much open work (now, not per period)', async () => {
      const { analyst, hanan } = await march();
      const departure = await newDeparture(15, { capacity: 30, seatsSold: 12 });
      const report = (await get(analyst.cookie, `reports?${period}`).expect(200)).body;
      // owing: confirmed bookings with a total, less verified payments (the 10,000,000 one is paid in full: 21,500,000 verified >= total)
      expect(report.outstandingSantim).toBe(50_000_000 + 5_000_000);
      expect(report.departureLoad).toEqual(expect.arrayContaining([expect.objectContaining({ id: departure.id, capacity: 30, seatsSold: 12, date: iso(day(15)) })]));
      expect(report.workload).toEqual(expect.arrayContaining([{ staff: 'Test hanan', open: 1 }]));
      expect(hanan.id).toBeTruthy();
    });

    it('is the last 90 days when no period is given, and refuses a period that makes no sense', async () => {
      const analyst = await person('analyst', 'staff', ['reports']);
      const report = (await get(analyst.cookie, 'reports').expect(200)).body;
      expect(report.period).toEqual({ from: iso(day(-89)), to: iso(day(0)) });
      expect(report).toMatchObject({ requests: 0, won: 0, conversionRate: null, avgMinutesToPrice: null });
      for (const bad of ['from=2025-03-31&to=2025-03-01', 'from=yesterday', 'to=2025-13-01', 'from=2015-01-01&to=2025-01-01']) expect((await get(analyst.cookie, `reports?${bad}`)).status, bad).toBe(400);
    });

    it('exports the bookings of the period as a file Excel opens, with the money in birr', async () => {
      const { analyst } = await march();
      const response = await get(analyst.cookie, `reports/bookings.csv?${period}`).expect(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toBe('attachment; filename="bookings-2025-03-01-to-2025-03-31.csv"');
      expect(response.headers['cache-control']).toBe('no-store');
      const lines = response.text.replace(/^﻿/, '').trim().split('\r\n');
      expect(lines[0]).toBe('Reference,Service,Stage,Payment,Total (ETB),Paid (ETB),Customer,Phone,Assigned to,Requested,Price sent,Lost reason');
      expect(lines).toHaveLength(6); // five bookings requested in March
      expect(lines.filter((line) => line.includes(',confirmed,')).map((line) => line.split(',')[4])).toEqual(['500000']); // 50,000,000 santim = 500,000 birr
      expect(lines.some((line) => line.endsWith(',price_too_high'))).toBe(true);
    });
  });
});
