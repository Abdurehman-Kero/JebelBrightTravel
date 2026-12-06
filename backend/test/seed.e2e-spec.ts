import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { LocalDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { isBookingReference, isInternationalPhone, santimFromBigInt, serviceKeys } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import { importDomesticTours, seedTours } from '../prisma/seed/tours.js';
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
    // The website's starting questions and answers, in all six languages, so production starts with what the site already says.
    const faq = await prisma.faq.findMany({ orderBy: { position: 'asc' } });
    expect(faq).toHaveLength(38);
    expect(faq.every((item) => item.published)).toBe(true);
    expect(faq.filter((item) => item.serviceKey === null)).toHaveLength(5); // the general questions
    for (const item of faq) {
      expect(Object.keys(item.question as object).sort(), item.id).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
      expect(Object.keys(item.answer as object).sort(), item.id).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
    }
    // The three levels of Umrah every departure belongs to (named in all six languages) and the owner's list of other places for the tours page.
    const levels = await prisma.package.findMany({ where: { serviceKey: 'umrah' }, orderBy: { position: 'asc' } });
    expect(levels.map((level) => level.slug)).toEqual(['umrah-economy', 'umrah-standard', 'umrah-ramadan']);
    for (const level of levels) {
      expect(level.status, level.slug).toBe('published');
      expect(Object.keys(level.title as object).sort(), level.slug).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
    }
    expect(settings.tourPlaces).toHaveLength(13);
    // The page texts the website already carried (About, why us, how it works, the About page), in all six languages; the legal pages wait for the owner.
    const texts = await prisma.siteText.findMany({ orderBy: { key: 'asc' } });
    expect(texts).toHaveLength(30);
    for (const text of texts) expect(Object.keys(text.value as object).sort(), text.key).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
    expect(texts.some((text) => text.key.startsWith('legal.'))).toBe(false);
    // Nothing invented: no departures and no tours until the agency adds its own.
    expect(await prisma.departure.count()).toBe(0);
    expect(await prisma.package.count({ where: { serviceKey: 'tour' } })).toBe(0);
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

  it('gives every sample staff member a sign-in, but never to production', async () => {
    await runSeed(prisma, { sample: true });
    expect(await prisma.staffCredential.count()).toBe(await prisma.staffUser.count());
    const credential = await prisma.staffCredential.findFirstOrThrow();
    expect(credential.passwordHash).toMatch(/^\$scrypt\$/);
    expect(credential.passwordHash).not.toContain('jebel-dev-password');

    // A person who already has a password keeps it when the seed runs again.
    await prisma.staffCredential.update({ where: { staffUserId: credential.staffUserId }, data: { passwordHash: '$scrypt$changed' } });
    await runSeed(prisma, { sample: true });
    expect((await prisma.staffCredential.findUniqueOrThrow({ where: { staffUserId: credential.staffUserId } })).passwordHash).toBe('$scrypt$changed');

    await emptyDatabase(prisma);
    await runSeed(prisma, { sample: false });
    expect(await prisma.staffCredential.count()).toBe(0);
  });

  it('makes the agency manager the Super Admin of the development database, with their own password', async () => {
    const { PasswordHasher } = await import('@nestjs/authentication');
    await runSeed(prisma, { sample: true });
    const admin = await prisma.staffUser.findUniqueOrThrow({ where: { email: 'jebelbright@gmail.com' }, include: { credential: true } });
    expect(admin).toMatchObject({ name: 'Super Admin', role: 'admin', active: true });
    expect(admin.credential?.mustChangePassword).toBe(false);
    const hasher = new PasswordHasher({ logN: 12 });
    expect(await hasher.verify('abbajabal@0974', admin.credential!.passwordHash)).toBe(true);
    expect(await hasher.verify('jebel-dev-password', admin.credential!.passwordHash)).toBe(false);
    expect(await prisma.staffUser.count({ where: { role: 'admin' } })).toBe(1);
    expect(await prisma.staffUser.findUnique({ where: { email: 'admin@example.test' } })).toBeNull();
    expect(await prisma.staffUser.count({ where: { name: { contains: 'Manager Example' } } })).toBe(0);
  });

  it('turns the sample manager of an older seed into the Super Admin in place, so what it owns stays', async () => {
    const { PasswordHasher } = await import('@nestjs/authentication');
    const old = await prisma.staffUser.create({ data: { name: 'Manager Example', email: 'admin@example.test', role: 'admin', credential: { create: { passwordHash: await new PasswordHasher({ logN: 12 }).hash('jebel-dev-password') } } } });
    await runSeed(prisma, { sample: true });
    const admin = await prisma.staffUser.findUniqueOrThrow({ where: { email: 'jebelbright@gmail.com' } });
    expect(admin.id).toBe(old.id); // the same record: its bookings, chat and history are still its own
    expect(admin.name).toBe('Super Admin');
    expect(await prisma.staffUser.count({ where: { role: 'admin' } })).toBe(1);
    const credential = await prisma.staffCredential.findUniqueOrThrow({ where: { staffUserId: old.id } });
    expect(await new PasswordHasher({ logN: 12 }).verify('abbajabal@0974', credential.passwordHash)).toBe(true);
  });

  it('knows an online database from one on this computer, so the development password of the super admin never goes online', async () => {
    const { isLocalDatabase } = await import('../prisma/seed/sample.js');
    expect(isLocalDatabase('postgresql://u:p@127.0.0.1:5440/jebel_dev')).toBe(true);
    expect(isLocalDatabase('postgresql://u:p@localhost/jebel_dev')).toBe(true);
    expect(isLocalDatabase(undefined)).toBe(true); // the development default
    expect(isLocalDatabase('postgresql://u:p@ep-sparkling-block.us-east-2.aws.neon.tech/neondb')).toBe(false);
    expect(isLocalDatabase('not a url')).toBe(false);
  });

  it('keeps the existing reference data when staff have edited it', async () => {
    await runSeed(prisma, { sample: false });
    await prisma.service.update({ where: { key: 'umrah' }, data: { title: { en: 'Umrah packages', om: 'Paakeejii Umraa' } } });
    await runSeed(prisma, { sample: false });
    expect((await prisma.service.findUniqueOrThrow({ where: { key: 'umrah' } })).title).toEqual({ en: 'Umrah packages', om: 'Paakeejii Umraa' });
  });

  it('never overwrites or brings back questions that staff edited or deleted', async () => {
    await runSeed(prisma, { sample: false });
    const [first, second] = await prisma.faq.findMany({ orderBy: { position: 'asc' }, take: 2 });
    await prisma.faq.update({ where: { id: first!.id }, data: { question: { en: 'Our own question?' } } });
    await prisma.faq.delete({ where: { id: second!.id } });
    await runSeed(prisma, { sample: false });
    expect(await prisma.faq.count()).toBe(37);
    expect((await prisma.faq.findUniqueOrThrow({ where: { id: first!.id } })).question).toEqual({ en: 'Our own question?' });
  });

  it('never overwrites or brings back levels of Umrah that staff renamed or deleted', async () => {
    await runSeed(prisma, { sample: false });
    await prisma.package.update({ where: { slug: 'umrah-standard' }, data: { title: { en: 'Our own level' } } });
    await prisma.package.delete({ where: { slug: 'umrah-ramadan' } });
    await runSeed(prisma, { sample: false });
    expect(await prisma.package.count({ where: { serviceKey: 'umrah' } })).toBe(2);
    expect((await prisma.package.findUniqueOrThrow({ where: { slug: 'umrah-standard' } })).title).toEqual({ en: 'Our own level' });
  });

  it('never overwrites a page text that staff edited, and adds one that is missing', async () => {
    await runSeed(prisma, { sample: false });
    await prisma.siteText.update({ where: { key: 'why.title' }, data: { value: { en: 'Why *us*' } } });
    await prisma.siteText.delete({ where: { key: 'how.subtitle' } }); // as if the text were added to the website later
    await runSeed(prisma, { sample: false });
    expect((await prisma.siteText.findUniqueOrThrow({ where: { key: 'why.title' } })).value).toEqual({ en: 'Why *us*' });
    expect(await prisma.siteText.count({ where: { key: 'how.subtitle' } })).toBe(1);
  });

  it('never overwrites the places staff put in the list of the tours page', async () => {
    await runSeed(prisma, { sample: false });
    await prisma.siteSettings.update({ where: { id: 'site' }, data: { tourPlaces: ['Lalibela'] } });
    await runSeed(prisma, { sample: false });
    expect((await prisma.siteSettings.findUniqueOrThrow({ where: { id: 'site' } })).tourPlaces).toEqual(['Lalibela']);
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

    it('gives the sample departures what their website cards show: hotel distance, what is included, and one that is full', async () => {
      const departures = await prisma.departure.findMany({ orderBy: { departureDate: 'asc' } });
      expect(departures).toHaveLength(4);
      for (const departure of departures) {
        expect(departure.hotelDistanceM, departure.id).not.toBeNull();
        expect(departure.includes.length, departure.id).toBeGreaterThan(0);
      }
      expect(departures.filter((departure) => departure.status === 'full')).toHaveLength(1);
      expect(await prisma.package.count({ where: { serviceKey: 'umrah' } })).toBe(3); // the sample packages are the levels themselves
      expect((await prisma.package.findUniqueOrThrow({ where: { slug: 'umrah-standard' } })).title).toMatchObject({ en: 'Standard Umrah', om: 'Umraa Idilee' });
    });

    it('has a reason on every lost booking, and seats that fit the departures', async () => {
      const lost = await prisma.booking.findMany({ where: { stage: 'lost' } });
      expect(lost.length).toBeGreaterThan(0);
      for (const booking of lost) expect(booking.lostReason).not.toBeNull();
      for (const departure of await prisma.departure.findMany()) expect(departure.seatsHeld + departure.seatsSold).toBeLessThanOrEqual(departure.capacity);
    });
  });

  describe('the sample tours (development only)', () => {
    let storage: string;
    beforeAll(async () => {
      storage = await mkdtemp(join(tmpdir(), 'jebel-seed-tours-'));
    });
    afterAll(async () => {
      await rm(storage, { recursive: true, force: true });
    });

    it('adds the 14 tour packages with their texts in six languages once, and leaves what staff changed alone', async () => {
      await runSeed(prisma, { sample: true });
      expect(await seedTours(prisma, { storageRoot: storage })).toBe(14);
      const tours = await prisma.package.findMany({ where: { serviceKey: 'tour' }, orderBy: { position: 'asc' }, include: { media: true } });
      expect(tours.map((tour) => tour.slug)).toEqual(['wenchi-crater-lake', 'bale', 'harar', 'abijatta-shalla', 'addis-ababa-city', 'abba-jifar-palace', 'soor-waterfall', 'sofomar', 'laphis-waterfall', 'borana-national-park', 'arba-minch-nechisar', 'danakil-depression', 'doho-lodge', 'awash-national-park'].map((slug) => `tour-${slug}`));
      for (const tour of tours) {
        expect(tour.status).toBe('published');
        expect(tour.theme, tour.slug).not.toBeNull();
        for (const text of [tour.title, tour.summary, tour.location, tour.category, tour.inclusions]) expect(Object.keys(text as object).sort(), tour.slug).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
      }
      // Every package has a photo of its own: no photo is shared between two places.
      const photos = tours.flatMap((tour) => tour.media.map((item) => item.mediaId));
      expect(photos).toHaveLength(14);
      expect(new Set(photos).size).toBe(14);

      await prisma.package.update({ where: { id: tours[0]!.id }, data: { title: { en: 'Our Wenchi' } } });
      expect(await seedTours(prisma, { storageRoot: storage })).toBe(0);
      expect((await importDomesticTours(prisma, new LocalDisk({ root: join(storage, 'photos') }))).kept).toHaveLength(14);
      expect((await prisma.package.findUniqueOrThrow({ where: { id: tours[0]!.id } })).title).toEqual({ en: 'Our Wenchi' });
    });

    it('completes a tour that is already there in place: same record, its own photo kept, no second copy', async () => {
      await runSeed(prisma, { sample: true });
      await prisma.package.deleteMany({ where: { serviceKey: 'tour' } });
      const old = await prisma.package.create({ data: { serviceKey: 'tour', slug: 'tour-2-day-danakil-depression-abc123', title: { en: '2-Day Danakil Depression Tour' }, summary: { en: 'Old words' }, status: 'published' } });
      await prisma.siteSettings.upsert({ where: { id: 'site' }, update: { tourPlaces: ['Dinsho', 'Wenchi'] }, create: { id: 'site', tourPlaces: ['Dinsho', 'Wenchi'] } });
      const result = await importDomesticTours(prisma, new LocalDisk({ root: join(storage, 'photos') }));
      expect([result.created.length, result.updated.length, result.placesRemoved]).toEqual([13, 1, ['Wenchi']]);
      const danakil = await prisma.package.findUniqueOrThrow({ where: { id: old.id }, include: { media: true } });
      expect([danakil.slug, danakil.lengthDays, danakil.nights, danakil.media.length]).toEqual(['tour-danakil-depression', 4, 3, 1]);
      expect(await prisma.package.count({ where: { serviceKey: 'tour' } })).toBe(14);
      expect((await prisma.siteSettings.findUniqueOrThrow({ where: { id: 'site' } })).tourPlaces).toEqual(['Dinsho']);
    });
  });
});
