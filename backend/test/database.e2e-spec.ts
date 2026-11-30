import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { createBookingReference, santimFromBigInt, serviceKeys, serviceSaleModes } from '@jebel/shared';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

// The database refuses bad data on its own (CHECK, UNIQUE and FOREIGN KEY rules), even if a bug in the API lets it through.
describe('Database integrity (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;

  const newCustomer = (phone = '+251910000101') => prisma.customer.create({ data: { name: 'Abdi Hassan', phone } });
  const newBooking = async (data: Partial<Parameters<PrismaService['booking']['create']>[0]['data']> = {}) => {
    const customer = await newCustomer(`+2519${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`);
    return prisma.booking.create({
      data: {
        reference: createBookingReference(),
        serviceKey: 'umrah',
        saleMode: 'package',
        customerId: customer.id,
        ...data,
      } as Parameters<PrismaService['booking']['create']>[0]['data'],
    });
  };

  beforeAll(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    await app.init();
    prisma = app.get(Prisma);
  });

  beforeEach(async () => {
    await emptyDatabase(prisma);
    // Bookings and packages point at their service, so the services exist first (the seed script does the same).
    await prisma.service.createMany({
      data: serviceKeys.map((key) => ({ key, saleMode: serviceSaleModes[key], title: { en: key }, summary: { en: key } })),
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('only accepts the test database here', async () => {
    const [current] = await prisma.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
    expect(current?.name).toMatch(/_test$/);
  });

  describe('customers', () => {
    it('stores phone numbers in international format, once each', async () => {
      await expect(newCustomer('0912289996')).rejects.toThrow(/customers_phone_format|check/i);
      await expect(newCustomer('+251 91 228 9996')).rejects.toThrow(/customers_phone_format|check/i);

      const customer = await newCustomer('+251912289996');
      expect(customer.language).toBe('en');
      expect(customer.source).toBe('web');
      await expect(newCustomer('+251912289996')).rejects.toThrow(/unique/i);
    });
  });

  describe('bookings', () => {
    it('keeps money as whole santim in a BigInt, exactly', async () => {
      const booking = await newBooking({ totalSantim: 55_500_000n, depositSantim: 18_500_000n });
      const stored = await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } });
      expect(stored.totalSantim).toBe(55_500_000n);
      expect(santimFromBigInt(stored.totalSantim!)).toBe(55_500_000);

      const huge = await newBooking({ totalSantim: 9_000_000_000_000n });
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: huge.id } })).totalSantim).toBe(9_000_000_000_000n);
    });

    it('refuses negative money', async () => {
      await expect(newBooking({ totalSantim: -1n })).rejects.toThrow(/bookings_money_not_negative|check/i);
    });

    it('accepts only references like JB-26-483920, each once', async () => {
      await expect(newBooking({ reference: 'JB-2026-483920' })).rejects.toThrow(/bookings_reference_format|check/i);
      await expect(newBooking({ reference: 'jb-26-483920' })).rejects.toThrow(/bookings_reference_format|check/i);
      await newBooking({ reference: 'JB-26-483920' });
      await expect(newBooking({ reference: 'JB-26-483920' })).rejects.toThrow(/unique/i);
    });

    it('needs a reason to be lost or cancelled', async () => {
      await expect(newBooking({ stage: 'lost' })).rejects.toThrow(/bookings_close_reason|check/i);
      await expect(newBooking({ stage: 'cancelled' })).rejects.toThrow(/bookings_close_reason|check/i);
      await newBooking({ stage: 'lost', lostReason: 'price_too_high' });
      await newBooking({ stage: 'cancelled', cancelReason: 'Customer changed the travel date' });
    });

    it('starts as a new, unpaid request that remembers when it arrived', async () => {
      const booking = await newBooking();
      expect(booking.stage).toBe('new_request');
      expect(booking.paymentStatus).toBe('unpaid');
      expect(booking.requestReceivedAt.getTime()).toBeGreaterThan(Date.now() - 60_000);
    });

    it('needs a real service and a real customer', async () => {
      await prisma.service.delete({ where: { key: 'transport' } });
      await expect(newBooking({ serviceKey: 'transport' })).rejects.toThrow(/foreign key|constraint/i);
    });
  });

  describe('money records', () => {
    it('records payments and quotes with positive amounts, a deposit never above the total', async () => {
      const booking = await newBooking();
      await expect(prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 0n, method: 'cash' } })).rejects.toThrow(/payments_amount_positive|check/i);
      const payment = await prisma.payment.create({ data: { bookingId: booking.id, amountSantim: 18_500_000n, method: 'bank_transfer', channel: 'CBE' } });
      expect(payment.status).toBe('submitted');

      const base = { bookingId: booking.id, validUntil: new Date(Date.now() + 48 * 3_600_000) };
      await expect(prisma.quote.create({ data: { ...base, totalSantim: 100n, depositSantim: 101n } })).rejects.toThrow(/quotes_money_valid|check/i);
      const quote = await prisma.quote.create({ data: { ...base, totalSantim: 55_500_000n, depositSantim: 18_500_000n } });
      expect(quote.version).toBe(1);
      expect(quote.status).toBe('draft');
      await expect(prisma.quote.create({ data: { ...base, totalSantim: 1n } })).rejects.toThrow(/unique/i); // version 1 exists
    });
  });

  describe('catalog', () => {
    const newPackage = () =>
      prisma.package.create({ data: { serviceKey: 'umrah', slug: 'umrah-standard', title: { en: 'Standard Umrah' }, summary: { en: 'Fourteen days' } } });

    it('never lets held plus sold seats exceed the capacity', async () => {
      const pack = await newPackage();
      const base = { packageId: pack.id, departureDate: new Date('2027-01-12') };
      await expect(prisma.departure.create({ data: { ...base, capacity: 10, seatsHeld: 6, seatsSold: 5 } })).rejects.toThrow(/departures_seats_valid|check/i);
      await expect(prisma.departure.create({ data: { ...base, capacity: 10, seatsSold: -1 } })).rejects.toThrow(/departures_seats_valid|check/i);
      const departure = await prisma.departure.create({ data: { ...base, capacity: 10, seatsHeld: 4, seatsSold: 6 } });
      expect(departure.status).toBe('open');
    });

    it('attaches a price-list entry to a package or a departure, never both and never neither', async () => {
      const pack = await newPackage();
      const departure = await prisma.departure.create({ data: { packageId: pack.id, departureDate: new Date('2027-01-12'), capacity: 40 } });
      await expect(prisma.priceOption.create({ data: { adultSantim: 100n } })).rejects.toThrow(/price_options_one_parent|check/i);
      await expect(prisma.priceOption.create({ data: { packageId: pack.id, departureId: departure.id, adultSantim: 100n } })).rejects.toThrow(/price_options_one_parent|check/i);
      await prisma.priceOption.create({ data: { packageId: pack.id, adultSantim: 100n, roomType: 'quad' } });
      await prisma.priceOption.create({ data: { departureId: departure.id, adultSantim: 120n, roomType: 'double' } });
    });

    it('removes a package together with its departures and price list', async () => {
      const pack = await newPackage();
      const departure = await prisma.departure.create({ data: { packageId: pack.id, departureDate: new Date('2027-01-12'), capacity: 40 } });
      await prisma.priceOption.create({ data: { departureId: departure.id, adultSantim: 120n } });
      await prisma.package.delete({ where: { id: pack.id } });
      expect(await prisma.departure.count()).toBe(0);
      expect(await prisma.priceOption.count()).toBe(0);
    });
  });

  describe('documents and settings', () => {
    it('gives every document an owner and some content', async () => {
      const base = { type: 'passport' as const, mimeType: 'application/pdf', sizeBytes: 1000 };
      await expect(prisma.document.create({ data: { ...base, fileKey: 'private/a' } })).rejects.toThrow(/documents_has_owner|check/i);
      const customer = await newCustomer();
      await expect(prisma.document.create({ data: { ...base, fileKey: 'private/b', customerId: customer.id, sizeBytes: 0 } })).rejects.toThrow(/documents_size_positive|check/i);
      await prisma.document.create({ data: { ...base, fileKey: 'private/c', customerId: customer.id } });
    });

    it('holds exactly one settings row', async () => {
      await expect(prisma.siteSettings.create({ data: { id: 'other' } })).rejects.toThrow(/site_settings_single_row|check/i);
      await prisma.siteSettings.create({ data: { id: 'site' } });
      await expect(prisma.siteSettings.create({ data: { id: 'site' } })).rejects.toThrow(/unique/i);
    });

    it('stores translated text as it is written, in any of the six languages', async () => {
      const faq = await prisma.faq.create({ data: { question: { en: 'Do I need a visa?', am: 'ቪዛ ያስፈልገኛል?', ar: 'هل أحتاج إلى تأشيرة؟' }, answer: { en: 'Yes.' } } });
      const stored = await prisma.faq.findUniqueOrThrow({ where: { id: faq.id } });
      expect(stored.question).toEqual({ en: 'Do I need a visa?', am: 'ቪዛ ያስፈልገኛል?', ar: 'هل أحتاج إلى تأشيرة؟' });
    });
  });

  describe('staff sign-in', () => {
    const staff = () => prisma.staffUser.create({ data: { name: 'Sara', email: `sara${Math.random()}@jebel.test`, role: 'staff' } });

    it('keeps one credential per staff user, removed with the person, and never a negative failure count', async () => {
      const person = await staff();
      await expect(prisma.staffCredential.create({ data: { staffUserId: person.id, passwordHash: '$scrypt$x', failedAttempts: -1 } })).rejects.toThrow(/failed_attempts|check/i);
      await prisma.staffCredential.create({ data: { staffUserId: person.id, passwordHash: '$scrypt$x' } });
      await expect(prisma.staffCredential.create({ data: { staffUserId: person.id, passwordHash: '$scrypt$y' } })).rejects.toThrow(/unique/i);
      await expect(prisma.staffCredential.create({ data: { staffUserId: '019ad1c4-0000-7000-8000-000000000000', passwordHash: '$scrypt$z' } })).rejects.toThrow(/foreign key/i);
      await prisma.staffUser.delete({ where: { id: person.id } });
      expect(await prisma.staffCredential.count()).toBe(0);
    });

    it('knows only two second-factor states for a session', async () => {
      const now = new Date();
      const base = { userId: 'someone', createdAt: now, expiresAt: now, lastActiveAt: now };
      await expect(prisma.staffSession.create({ data: { ...base, id: 'a', mfa: 'maybe' } })).rejects.toThrow(/staff_sessions_mfa_check|check/i);
      await prisma.staffSession.create({ data: { ...base, id: 'b', mfa: 'pending' } });
      await prisma.staffSession.create({ data: { ...base, id: 'c', mfa: 'verified' } });
      await prisma.staffSession.create({ data: { ...base, id: 'd' } });
    });
  });
});
