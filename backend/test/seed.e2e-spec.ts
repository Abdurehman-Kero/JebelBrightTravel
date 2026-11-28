import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { isBookingReference, isInternationalPhone, santimFromBigInt, serviceKeys } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

describe('Seed script (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;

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
  });

  afterAll(async () => {
    await app.close();
  });

  it('seeds only the reference data in production mode: services, visa products and the real contact details', async () => {
    expect(await runSeed(prisma, { sample: false })).toEqual({ sample: false });

    expect((await prisma.service.findMany({ orderBy: { position: 'asc' } })).map((service) => service.key)).toEqual([...serviceKeys]);
    expect((await prisma.visaProduct.findMany({ orderBy: { position: 'asc' } })).map((product) => product.slug)).toEqual(['umrah-saudi-arabia', 'dubai-visit-30', 'dubai-visit-60']);
    const settings = await prisma.siteSettings.findUniqueOrThrow({ where: { id: 'site' } });
    expect(JSON.stringify(settings.phones)).toContain('+251912289996');
    expect(settings.licenseNumber).toBeNull(); // waiting for the owner
    expect(await prisma.staffUser.count()).toBe(0);
    expect(await prisma.customer.count()).toBe(0);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('adds the invented sample data for development, once, however many times it runs', async () => {
    const first = await runSeed(prisma, { sample: true });
    expect(first).toEqual({ sample: true, bookings: 14, enquiries: 3 });
    const counts = async () => [await prisma.booking.count(), await prisma.customer.count(), await prisma.traveler.count(), await prisma.payment.count(), await prisma.timelineEvent.count(), await prisma.service.count()];
    const before = await counts();

    expect(await runSeed(prisma, { sample: true })).toEqual({ sample: true, bookings: 0, enquiries: 0 });
    expect(await counts()).toEqual(before);
  });

  it('keeps the existing reference data when staff have edited it', async () => {
    await runSeed(prisma, { sample: false });
    await prisma.service.update({ where: { key: 'umrah' }, data: { title: { en: 'Umrah packages', om: 'Paakeejii Umraa' } } });
    await runSeed(prisma, { sample: false });
    expect((await prisma.service.findUniqueOrThrow({ where: { key: 'umrah' } })).title).toEqual({ en: 'Umrah packages', om: 'Paakeejii Umraa' });
  });

  describe('the sample story', () => {
    beforeEach(async () => {
      await runSeed(prisma, { sample: true });
    });

    it('uses only valid references and fake international phone numbers', async () => {
      for (const booking of await prisma.booking.findMany()) expect(isBookingReference(booking.reference), booking.reference).toBe(true);
      for (const customer of await prisma.customer.findMany()) {
        expect(isInternationalPhone(customer.phone), customer.phone).toBe(true);
        expect(customer.phone.startsWith('+2519100'), 'sample numbers stay in the fake range').toBe(true);
      }
    });

    it('has the booking the tracking page example uses, with its travelers, documents and money', async () => {
      const booking = await prisma.booking.findUniqueOrThrow({
        where: { reference: 'JB-26-483920' },
        include: { travelers: true, documents: true, payments: true, quotes: true, timeline: true, assignee: true },
      });
      expect(booking.stage).toBe('in_progress');
      expect(booking.paymentStatus).toBe('partly_paid');
      expect(santimFromBigInt(booking.totalSantim!)).toBe(55_500_000); // 555,000 birr
      expect(booking.travelers).toHaveLength(3);
      expect(booking.documents).toHaveLength(4);
      expect(booking.quotes).toHaveLength(1);
      expect(booking.timeline).toHaveLength(8);
      expect(booking.assignee?.name).toBe('Hanan Abdi');
      expect(booking.payments.map((payment) => santimFromBigInt(payment.amountSantim))).toEqual([18_500_000]);
    });

    it('agrees with itself: payment status matches the verified payments, and nobody verifies their own payment', async () => {
      for (const booking of await prisma.booking.findMany({ include: { payments: true } })) {
        const paid = booking.payments.filter((payment) => payment.status === 'verified').reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0);
        const total = booking.totalSantim === null ? 0 : santimFromBigInt(booking.totalSantim);
        if (booking.paymentStatus === 'paid') expect(paid, booking.reference).toBe(total);
        if (booking.paymentStatus === 'partly_paid') {
          expect(paid, booking.reference).toBeGreaterThan(0);
          expect(paid, booking.reference).toBeLessThan(total);
        }
        if (booking.paymentStatus === 'unpaid') expect(paid, booking.reference).toBe(0);
        for (const payment of booking.payments) expect(payment.verifiedById, booking.reference).not.toBe(payment.recordedById);
      }
    });

    it('shows customers only the steps meant for them, never a price or an internal note', async () => {
      const visible = await prisma.timelineEvent.findMany({ where: { visibleToCustomer: true } });
      expect(visible.length).toBeGreaterThan(0);
      for (const event of visible) expect(['created', 'stage_change', 'message']).toContain(event.type);
      expect(await prisma.timelineEvent.count({ where: { type: { in: ['note', 'call', 'quote', 'payment'] }, visibleToCustomer: true } })).toBe(0);
    });

    it('has a reason on every lost booking, and seats that fit the departures', async () => {
      const lost = await prisma.booking.findMany({ where: { stage: 'lost' } });
      expect(lost.length).toBeGreaterThan(0);
      for (const booking of lost) expect(booking.lostReason).not.toBeNull();
      for (const departure of await prisma.departure.findMany()) expect(departure.seatsHeld + departure.seatsSold).toBeLessThanOrEqual(departure.capacity);
    });
  });
});
