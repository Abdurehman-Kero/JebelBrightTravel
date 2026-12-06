import { PasswordHasher } from '@nestjs/authentication';
import { birrToSantim, santimToBigInt, serviceSaleModes, type BookingStage } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { DEVELOPMENT_DATABASE_URL } from '../../src/config/env.js';
import { LEGACY_SAMPLE_ADMIN_EMAIL, sampleBookings, sampleChat, sampleEnquiries, samplePackages, samplePendingPayments, sampleStaff, type SampleBooking, type SampleEvent } from './sample-data.js';

type Database = Pick<PrismaClient, 'booking' | 'customer' | 'traveler' | 'bookingTraveler' | 'document' | 'payment' | 'quote' | 'timelineEvent'>;
type Ids = Map<string, string>;

const santim = (birr: number) => santimToBigInt(birrToSantim(birr));
const minutesBefore = (now: Date, minutes: number) => new Date(now.getTime() - minutes * 60_000);
const daysBefore = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) - days * 86_400_000);

/**
 * The password of every sample staff account, for development only (the sample data is never seeded in production).
 * The super admin (jebelbright@gmail.com) has a password of their own, set only when the database is on this computer: the sample data
 * can also be put into a shared beta database (docs/deploy-beta.md), and a known password must never become the real manager's there.
 */
export const DEVELOPMENT_STAFF_PASSWORD = 'jebel-dev-password';

/** True when the database is on this computer (not an online one that other people use). */
export function isLocalDatabase(url: string | undefined = process.env.DATABASE_URL): boolean {
  try {
    return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url ?? DEVELOPMENT_DATABASE_URL).hostname);
  } catch {
    return false;
  }
}

/**
 * Staff accounts with the development password. Returns key -> id. An account that already has a password keeps it. The sample manager of
 * earlier seeds (admin@example.test) becomes the super admin in place when there is one, so what it owns (bookings, chat) stays.
 */
async function seedStaff(prisma: PrismaClient): Promise<Ids> {
  const ids: Ids = new Map();
  const local = isLocalDatabase();
  // A light setting, so seeding is quick; the first real sign-in stores a hash with the full-strength setting instead.
  const hasher = new PasswordHasher({ logN: 12 });
  const shared = await hasher.hash(DEVELOPMENT_STAFF_PASSWORD);
  for (const person of sampleStaff) {
    // A super admin with a password of their own gets it only in a local database; elsewhere no password is set (the invitation or `npm run staff` makes one).
    const hash = person.password ? (local ? await hasher.hash(person.password) : null) : shared;
    const legacy = person.key === 'admin' && local ? await prisma.staffUser.findUnique({ where: { email: LEGACY_SAMPLE_ADMIN_EMAIL } }) : null;
    const taken = legacy ? await prisma.staffUser.findUnique({ where: { email: person.email } }) : null;
    const row =
      legacy && !taken
        ? await prisma.staffUser.update({ where: { id: legacy.id }, data: { name: person.name, email: person.email } })
        : await prisma.staffUser.upsert({
            where: { email: person.email },
            update: {},
            create: { name: person.name, email: person.email, role: person.role, ...(person.areas ? { areas: person.areas } : {}) },
          });
    if (hash) {
      await prisma.staffCredential.upsert({ where: { staffUserId: row.id }, update: legacy && !taken ? { passwordHash: hash, mustChangePassword: false } : {}, create: { staffUserId: row.id, passwordHash: hash } });
    }
    ids.set(person.key, row.id);
  }
  return ids;
}

/** Packages with departures and the internal price list. Returns "slug|date" -> ids of the package and the departure. */
async function seedCatalog(prisma: PrismaClient): Promise<Map<string, { packageId: string; departureId: string }>> {
  const found = new Map<string, { packageId: string; departureId: string }>();
  for (const pack of samplePackages) {
    const row = await prisma.package.upsert({
      where: { slug: pack.slug },
      update: {},
      create: {
        serviceKey: 'umrah',
        slug: pack.slug,
        title: { en: pack.title },
        summary: { en: 'Sample package for development.' },
        lengthDays: pack.lengthDays,
        inclusions: { en: ['Umrah visa', 'Return flights', 'Hotels near the Haram', 'Guide'] },
        hotels: [
          { city: 'Makkah', name: 'Sample hotel Makkah', stars: 4, distanceToHaramMeters: 400 },
          { city: 'Madinah', name: 'Sample hotel Madinah', stars: 4, distanceToHaramMeters: 300 },
        ],
        status: 'published',
        featured: pack.slug === 'umrah-standard',
        publishedAt: new Date(),
      },
    });
    for (const dep of pack.departures) {
      const date = new Date(`${dep.date}T00:00:00Z`);
      let departure = await prisma.departure.findFirst({ where: { packageId: row.id, departureDate: date } });
      const card = { hotelDistanceM: dep.hotelDistanceM, includes: [...dep.includes], status: dep.sold + dep.held >= dep.capacity ? ('full' as const) : dep.capacity - dep.sold - dep.held < 5 ? ('few_seats' as const) : ('open' as const) };
      if (departure && departure.hotelDistanceM === null && departure.includes.length === 0) {
        // A sample departure made before the website's departure cards existed: give it what the card shows (sample data only).
        departure = await prisma.departure.update({ where: { id: departure.id }, data: card });
      }
      if (!departure) {
        departure = await prisma.departure.create({
          data: { packageId: row.id, departureDate: date, returnDate: new Date(`${dep.returnDate}T00:00:00Z`), capacity: dep.capacity, seatsHeld: dep.held, seatsSold: dep.sold, bookingDeadline: daysBefore(dep.date, 30), ...card },
        });
        for (const roomType of ['quad', 'triple', 'double'] as const) {
          await prisma.priceOption.create({
            data: { departureId: departure.id, roomType, adultSantim: santim(dep.prices[roomType]), childSantim: santim(dep.prices.child), infantSantim: santim(dep.prices.infant) },
          });
        }
      }
      found.set(`${pack.slug}|${dep.date}`, { packageId: row.id, departureId: departure.id });
    }
  }
  return found;
}

const timelineOf = (event: SampleEvent, booking: SampleBooking) => {
  switch (event.kind) {
    case 'created':
      return { type: 'created' as const, text: null, data: { source: booking.customer.source }, visible: true };
    case 'price':
      return { type: 'quote' as const, text: `Price sent, valid for ${event.days} days`, data: { amountSantim: birrToSantim(event.birr), validDays: event.days }, visible: false };
    case 'stage':
      return { type: 'stage_change' as const, text: null, data: { to: event.stage }, visible: true };
    case 'payment':
      return { type: 'payment' as const, text: null, data: { amountSantim: birrToSantim(event.birr) }, visible: false };
    case 'lost':
      return { type: 'stage_change' as const, text: null, data: { to: 'lost', reason: event.reason }, visible: false };
    default:
      return { type: event.kind, text: event.text, data: undefined, visible: event.kind === 'message' };
  }
};

const quoteStatusFor = (stage: BookingStage) => (stage === 'new_request' ? 'draft' : stage === 'price_sent' ? 'sent' : stage === 'lost' ? 'expired' : 'accepted');

/** One booking with its customer, travelers, documents, quote, payments and history. Skipped when it already exists. */
async function seedBooking(prisma: PrismaClient, b: SampleBooking, staff: Ids, catalog: Awaited<ReturnType<typeof seedCatalog>>, now: Date): Promise<boolean> {
  if (await prisma.booking.findUnique({ where: { reference: b.reference }, select: { id: true } })) return false;

  await prisma.$transaction(async (transaction) => {
    const tx: Database = transaction;
    const customer = await tx.customer.upsert({
      where: { phone: b.customer.phone },
      update: {},
      create: { ...b.customer, consentAt: now },
    });
    const received = Math.max(...b.events.map((event) => event.ago));
    const price = b.events.find((event) => event.kind === 'price');
    const payments = b.events.filter((event) => event.kind === 'payment');
    const lost = b.events.find((event) => event.kind === 'lost');
    const place = b.package && b.departure ? catalog.get(`${b.package}|${b.departure}`) : undefined;
    const total = b.totalBirr === null ? null : santim(b.totalBirr);

    const booking = await tx.booking.create({
      data: {
        reference: b.reference,
        serviceKey: b.service,
        saleMode: serviceSaleModes[b.service],
        customerId: customer.id,
        stage: b.stage,
        paymentStatus: b.payment,
        totalSantim: total,
        depositSantim: payments[0] ? santim(payments[0].birr) : null,
        balanceDueOn: b.departure ? daysBefore(b.departure, 30) : null,
        packageId: place?.packageId,
        departureId: place?.departureId,
        details: { summary: b.summary, ...b.details },
        assigneeId: staff.get(b.assignee),
        source: b.customer.source,
        language: b.customer.language,
        requestReceivedAt: minutesBefore(now, received),
        priceSentAt: price ? minutesBefore(now, price.ago) : null,
        lostReason: lost?.kind === 'lost' ? lost.reason : null,
        closedAt: lost ? minutesBefore(now, lost.ago) : null,
      },
    });

    const travelerIds = new Map<string, string>();
    for (const [index, traveler] of b.travelers.entries()) {
      const row = await tx.traveler.create({
        data: {
          customerId: customer.id,
          fullName: traveler.name,
          passportNumber: traveler.passport === 'missing' ? null : `EP${b.reference.slice(-6)}${index}`,
          passportExpiry: traveler.passport === 'ok' ? new Date('2029-06-15') : traveler.passport === 'expiring' ? new Date('2027-05-20') : null,
          relation: index === 0 ? 'self' : null,
        },
      });
      travelerIds.set(traveler.name, row.id);
      const preparing = b.stage === 'in_progress' || b.stage === 'ready_to_travel';
      await tx.bookingTraveler.create({
        data: {
          bookingId: booking.id,
          travelerId: row.id,
          priceSantim: total === null ? null : total / BigInt(b.travelers.length),
          documentsState: traveler.docs,
          visaState: traveler.visa ?? (preparing && ['umrah', 'hajj', 'visa'].includes(b.service) ? 'preparing' : 'not_needed'),
          ticketState: traveler.ticket ?? (preparing && ['umrah', 'hajj', 'flight'].includes(b.service) ? 'pending' : 'not_needed'),
        },
      });
    }

    for (const [index, doc] of b.documents.entries()) {
      await tx.document.create({
        data: {
          bookingId: booking.id,
          travelerId: travelerIds.get(doc.owner),
          type: doc.type,
          fileKey: `sample/${b.reference}/${index + 1}.pdf`, // seed/sample-documents.ts writes a sample PDF for it (development)
          mimeType: 'application/pdf',
          sizeBytes: 1,
          status: doc.status,
        },
      });
    }

    if (price) {
      const amount = santim(price.birr);
      await tx.quote.create({
        data: {
          bookingId: booking.id,
          lines: [{ label: b.summary, quantity: b.travelers.length, totalSantim: Number(amount) }],
          totalSantim: amount,
          depositSantim: payments[0] ? santim(payments[0].birr) : null,
          validUntil: new Date(minutesBefore(now, price.ago).getTime() + price.days * 86_400_000),
          status: quoteStatusFor(b.stage),
          sentAt: minutesBefore(now, price.ago),
          sentById: staff.get(price.by),
          acceptedAt: quoteStatusFor(b.stage) === 'accepted' ? minutesBefore(now, price.ago - 10) : null,
          acceptedVia: quoteStatusFor(b.stage) === 'accepted' ? 'phone' : null,
        },
      });
    }

    for (const payment of payments) {
      await tx.payment.create({
        data: {
          bookingId: booking.id,
          amountSantim: santim(payment.birr),
          method: 'bank_transfer',
          channel: 'CBE',
          status: 'verified',
          recordedById: staff.get(b.assignee),
          verifiedById: staff.get(payment.by),
          verifiedAt: minutesBefore(now, payment.ago),
          paidAt: minutesBefore(now, payment.ago + 60),
        },
      });
    }

    for (const event of b.events) {
      const entry = timelineOf(event, b);
      await tx.timelineEvent.create({
        data: {
          bookingId: booking.id,
          type: entry.type,
          text: entry.text,
          data: entry.data,
          visibleToCustomer: entry.visible,
          actorId: 'by' in event ? staff.get(event.by) : null,
          createdAt: minutesBefore(now, event.ago),
        },
      });
    }
    // Over a slow link (seeding a hosted database from a laptop) one booking takes more than Prisma's default 5 s.
  }, { timeout: 120_000, maxWait: 30_000 });
  return true;
}

export async function seedSampleData(prisma: PrismaClient, now: Date = new Date()): Promise<{ bookings: number; enquiries: number }> {
  const staff = await seedStaff(prisma);
  const catalog = await seedCatalog(prisma);

  let bookings = 0;
  for (const booking of sampleBookings) if (await seedBooking(prisma, booking, staff, catalog, now)) bookings++;

  let enquiries = 0;
  for (const enquiry of sampleEnquiries) {
    if (await prisma.enquiry.findFirst({ where: { phone: enquiry.phone, message: enquiry.message }, select: { id: true } })) continue;
    await prisma.enquiry.create({
      data: { name: enquiry.name, phone: enquiry.phone, serviceKey: enquiry.service, language: enquiry.language, message: enquiry.message, createdAt: minutesBefore(now, enquiry.ago) },
    });
    enquiries++;
  }

  // Payments waiting to be verified, so the Payments area has a queue to show (each is made once).
  for (const item of samplePendingPayments) {
    const booking = await prisma.booking.findUnique({ where: { reference: item.reference }, select: { id: true } });
    if (!booking || (await prisma.payment.findFirst({ where: { bookingId: booking.id, transactionRef: item.transactionRef }, select: { id: true } }))) continue;
    await prisma.payment.create({
      data: { bookingId: booking.id, amountSantim: santim(item.birr), method: item.method, channel: item.channel, payerName: item.payer, transactionRef: item.transactionRef, status: 'submitted', recordedById: staff.get(item.by), paidAt: minutesBefore(now, item.ago), createdAt: minutesBefore(now, item.ago) },
    });
  }

  // A little chat, only while nobody has written anything yet (never added back after people delete or the table fills).
  if ((await prisma.chatMessage.count()) === 0) {
    for (const message of sampleChat) {
      const [from, to] = [staff.get(message.from), staff.get(message.to)];
      if (!from || !to) continue;
      const at = minutesBefore(now, message.ago);
      await prisma.chatMessage.create({ data: { senderId: from, recipientId: to, body: message.body, createdAt: at, readAt: message.read ? at : null } });
    }
  }
  return { bookings, enquiries };
}
