import { Injectable } from '@nestjs/common';
import { displayStage, santimFromBigInt, type TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { missing } from '../../common/errors.js';
import { passportStatus } from '../../common/passport.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { bookingViews, PAGE_SIZE, type BookingView, type bookingsQuerySchema } from './bookings.schemas.js';
import { listPrice } from './bookings.pricing.js';
import { DEPARTING_DAYS, searchWhere, startOfDay, viewWhere } from './bookings.views.js';

const minutesSince = (date: Date) => Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
const day = (date: Date | null) => (date ? date.toISOString().slice(0, 10) : null);
const money = (value: bigint | null) => (value === null ? null : santimFromBigInt(value));

const listInclude = {
  customer: { select: { name: true, phone: true } },
  assignee: { select: { id: true, name: true } },
  departure: { select: { departureDate: true } },
  travelers: { select: { documentsState: true, visaState: true, ticketState: true } },
} satisfies Prisma.BookingInclude;
const detailInclude = {
  customer: { select: { id: true, name: true, phone: true, language: true } },
  assignee: { select: { id: true, name: true } },
  contactedBy: { select: { id: true, name: true } },
  departure: { select: { id: true, departureDate: true, returnDate: true, package: { select: { title: true, lengthDays: true } }, priceOptions: true } },
  package: { select: { title: true, lengthDays: true } },
  travelers: { include: { traveler: true }, orderBy: { createdAt: 'asc' } },
  quotes: { orderBy: { version: 'desc' } },
  payments: { orderBy: { createdAt: 'desc' }, include: { recordedBy: { select: { name: true } }, verifiedBy: { select: { name: true } } } },
  timeline: { orderBy: { createdAt: 'asc' }, include: { actor: { select: { id: true, name: true } } } },
  documents: { orderBy: { createdAt: 'asc' }, include: { traveler: { select: { id: true, fullName: true } }, uploadedBy: { select: { name: true } }, verifiedBy: { select: { name: true } } } },
} satisfies Prisma.BookingInclude;
type DetailRow = Prisma.BookingGetPayload<{ include: typeof detailInclude }>;

/**
 * What the Staff Portal's Bookings, Today and booking page read: the list with its saved views, the numbers and tasks of the Today screen, and one
 * booking with its price, money, travelers, documents and history. Open to everyone who signs in. Money is in santim and internal (decision D1).
 */
@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async verifiedByBooking(ids: string[]): Promise<Map<string, number>> {
    if (ids.length === 0) return new Map();
    const sums = await this.prisma.payment.groupBy({ by: ['bookingId'], where: { bookingId: { in: ids }, status: 'verified' }, _sum: { amountSantim: true } });
    return new Map(sums.map((row) => [row.bookingId, santimFromBigInt(row._sum.amountSantim ?? 0n)]));
  }

  async list(userId: string, query: z.output<typeof bookingsQuerySchema>) {
    const parts: Prisma.BookingWhereInput[] = [viewWhere(query.view, userId)];
    const search = searchWhere(query.q);
    if (search) parts.push(search);
    if (query.service) parts.push({ serviceKey: query.service });
    const where: Prisma.BookingWhereInput = { AND: parts };
    const [total, rows, counts] = await Promise.all([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        include: listInclude,
        orderBy: query.view === 'price' ? { requestReceivedAt: 'asc' } : { updatedAt: 'desc' },
        skip: (query.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.counts(userId),
    ]);
    const paid = await this.verifiedByBooking(rows.map((row) => row.id));
    return {
      view: query.view,
      page: query.page,
      pageSize: PAGE_SIZE,
      total,
      counts,
      items: rows.map((row) => ({
        reference: row.reference,
        service: row.serviceKey,
        summary: ((row.details ?? {}) as { summary?: string }).summary ?? '',
        customer: { name: row.customer.name, phone: row.customer.phone },
        language: row.language,
        source: row.source,
        stage: row.stage,
        step: displayStage(row.stage, row.travelers),
        travelerCount: row.travelers.length,
        paymentStatus: row.paymentStatus,
        totalSantim: money(row.totalSantim),
        paidSantim: paid.get(row.id) ?? 0,
        assignee: row.assignee,
        departureDate: day(row.departure?.departureDate ?? null),
        updatedAt: row.updatedAt,
        waitingMinutes: row.stage === 'new_request' && !row.contactedAt ? minutesSince(row.requestReceivedAt) : null,
        contacted: row.contactedAt !== null,
        lostReason: row.lostReason,
      })),
    };
  }

  /** How many bookings each saved view holds (the numbers on the tabs). */
  async counts(userId: string): Promise<Record<BookingView, number>> {
    const entries = await Promise.all(bookingViews.map(async (view) => [view, await this.prisma.booking.count({ where: viewWhere(view, userId) })] as const));
    return Object.fromEntries(entries) as Record<BookingView, number>;
  }

  /** The Today screen: six numbers for everyone, the signed-in person's own tasks (what is assigned to them), and what happened lately. */
  async today(userId: string) {
    const now = new Date();
    const departingWhere = viewWhere('departing', userId, now);
    const [counts, uncontacted, oldest, verify, docsTravelers, departing, taskRequests, taskExpiring, taskDocs, events] = await Promise.all([
      this.counts(userId),
      this.prisma.booking.count({ where: { stage: 'new_request', contactedAt: null } }),
      this.prisma.booking.findFirst({ where: { stage: 'new_request', contactedAt: null }, orderBy: { requestReceivedAt: 'asc' }, select: { requestReceivedAt: true } }),
      this.prisma.payment.count({ where: { status: 'submitted' } }),
      this.prisma.bookingTraveler.count({ where: { documentsState: { not: 'verified' }, booking: { stage: { in: ['confirmed', 'in_progress'] } } } }),
      this.prisma.booking.findMany({ where: departingWhere, select: { departureId: true, _count: { select: { travelers: true } } } }),
      this.prisma.booking.findMany({ where: { stage: 'new_request', contactedAt: null, assigneeId: userId }, orderBy: { requestReceivedAt: 'asc' }, take: 8, include: { customer: { select: { name: true } } } }),
      this.prisma.booking.findMany({ where: { AND: [viewWhere('expiring', userId, now), { assigneeId: userId }] }, orderBy: { updatedAt: 'asc' }, take: 5, include: { customer: { select: { name: true } } } }),
      this.prisma.booking.findMany({ where: { AND: [viewWhere('docs', userId, now), { assigneeId: userId }] }, orderBy: { updatedAt: 'asc' }, take: 5, include: { customer: { select: { name: true } } } }),
      this.prisma.timelineEvent.findMany({
        where: { type: { in: ['created', 'stage_change', 'quote', 'payment', 'note', 'call'] } },
        orderBy: { createdAt: 'desc' },
        take: 12,
        include: { actor: { select: { name: true } }, booking: { select: { reference: true, customer: { select: { name: true } } } } },
      }),
    ]);
    return {
      stats: {
        price: { count: uncontacted, oldestMinutes: oldest ? minutesSince(oldest.requestReceivedAt) : 0 },
        verify: { count: verify },
        docs: { count: docsTravelers },
        departures: { count: new Set(departing.map((row) => row.departureId)).size, travelers: departing.reduce((sum, row) => sum + row._count.travelers, 0), withinDays: DEPARTING_DAYS },
        expiring: { count: counts.expiring },
        visas: { count: counts.visa },
      },
      tasks: [
        ...taskRequests.map((row) => ({ kind: 'price' as const, reference: row.reference, name: row.customer.name, waitingMinutes: minutesSince(row.requestReceivedAt) })),
        ...taskExpiring.map((row) => ({ kind: 'priceExpiring' as const, reference: row.reference, name: row.customer.name, waitingMinutes: null })),
        ...taskDocs.map((row) => ({ kind: 'docs' as const, reference: row.reference, name: row.customer.name, waitingMinutes: null })),
      ],
      activity: events.map((event) => ({
        id: event.id,
        type: event.type,
        who: event.actor?.name ?? null,
        reference: event.booking.reference,
        customer: event.booking.customer.name,
        text: event.text,
        data: event.data as Record<string, unknown> | null,
        createdAt: event.createdAt,
      })),
    };
  }

  /** One booking in full. */
  async detail(reference: string) {
    const row = await this.prisma.booking.findUnique({ where: { reference }, include: detailInclude });
    if (!row) return missing('booking');
    return this.detailDto(row);
  }

  detailDto(row: DetailRow) {
    const verified = row.payments.filter((payment) => payment.status === 'verified').reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0);
    const waiting = row.payments.filter((payment) => payment.status === 'submitted').reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0);
    const quote = row.quotes.find((candidate) => candidate.status === 'sent' || candidate.status === 'accepted') ?? null;
    const details = (row.details ?? {}) as { summary?: string; callTime?: string; preferred?: string };
    const trip = row.departure?.package ?? row.package;
    const now = new Date();
    return {
      reference: row.reference,
      service: row.serviceKey,
      summary: details.summary ?? '',
      customer: { id: row.customer.id, name: row.customer.name, phone: row.customer.phone, language: row.language },
      source: row.source,
      stage: row.stage,
      step: displayStage(row.stage, row.travelers),
      paymentStatus: row.paymentStatus,
      assignee: row.assignee,
      receivedAt: row.requestReceivedAt,
      updatedAt: row.updatedAt,
      waitingMinutes: row.stage === 'new_request' && !row.contactedAt ? minutesSince(row.requestReceivedAt) : null,
      contactedAt: row.contactedAt,
      contactedVia: row.contactedVia,
      contactedBy: row.contactedBy,
      preferred: details.preferred ?? null,
      lostReason: row.lostReason,
      cancelReason: row.cancelReason,
      trip: trip ? { title: trip.title as unknown as TranslatedText, days: trip.lengthDays } : null,
      departure: row.departure ? { id: row.departure.id, date: day(row.departure.departureDate), returnDate: day(row.departure.returnDate) } : null,
      money: {
        totalSantim: money(row.totalSantim),
        depositSantim: money(row.depositSantim),
        paidSantim: verified,
        waitingSantim: waiting,
        quote: quote ? { version: quote.version, totalSantim: santimFromBigInt(quote.totalSantim), validUntil: quote.validUntil, expired: quote.validUntil < now, sentAt: quote.sentAt, status: quote.status } : null,
      },
      priceList: row.departure
        ? {
            ...listPrice(
              row.travelers.map((entry) => ({ id: entry.id, name: entry.traveler.fullName, kind: entry.kind, roomType: entry.roomType })),
              row.departure.priceOptions.map((option) => ({
                roomType: option.roomType,
                adultSantim: santimFromBigInt(option.adultSantim),
                childSantim: option.childSantim === null ? null : santimFromBigInt(option.childSantim),
                infantSantim: option.infantSantim === null ? null : santimFromBigInt(option.infantSantim),
              })),
            ),
            rooms: row.departure.priceOptions.map((option) => option.roomType).filter((room) => room !== null),
          }
        : null,
      travelers: row.travelers.map((entry) => ({
        id: entry.id,
        name: entry.traveler.fullName,
        kind: entry.kind,
        passport: passportStatus(entry.traveler),
        passportExpiry: day(entry.traveler.passportExpiry),
        roomType: entry.roomType,
        documentsState: entry.documentsState,
        visaState: entry.visaState,
        ticketState: entry.ticketState,
      })),
      documents: row.documents.map((document) => ({
        id: document.id,
        type: document.type,
        status: document.status,
        owner: document.traveler?.fullName ?? null,
        travelerId: row.travelers.find((entry) => entry.travelerId === document.traveler?.id)?.id ?? null,
        name: document.originalName,
        mimeType: document.mimeType,
        sizeBytes: document.sizeBytes,
        rejectReason: document.rejectReason,
        uploadedBy: document.uploadedBy?.name ?? null,
        verifiedBy: document.verifiedBy?.name ?? null,
        createdAt: document.createdAt,
      })),
      payments: row.payments.map((payment) => ({
        id: payment.id,
        amountSantim: santimFromBigInt(payment.amountSantim),
        method: payment.method,
        status: payment.status,
        recordedBy: payment.recordedBy?.name ?? null,
        verifiedBy: payment.verifiedBy?.name ?? null,
        createdAt: payment.createdAt,
      })),
      timeline: row.timeline.map((event) => ({ id: event.id, type: event.type, who: event.actor, text: event.text, data: event.data as Record<string, unknown> | null, createdAt: event.createdAt })),
    };
  }

  /** The departures this booking could be for: open, not past, of a level of the booking's service. */
  async departures(reference: string) {
    const booking = await this.prisma.booking.findUnique({ where: { reference }, select: { serviceKey: true, departureId: true } });
    if (!booking) return missing('booking');
    const rows = await this.prisma.departure.findMany({
      where: { package: { serviceKey: booking.serviceKey }, departureDate: { gte: startOfDay(new Date()) }, OR: [{ status: { in: ['open', 'few_seats'] } }, { id: booking.departureId ?? undefined }] },
      orderBy: { departureDate: 'asc' },
      take: 60,
      include: { package: { select: { title: true } } },
    });
    return rows.map((row) => ({ id: row.id, date: day(row.departureDate), level: row.package.title as unknown as TranslatedText, seatsLeft: Math.max(0, row.capacity - row.seatsSold - row.seatsHeld), status: row.status }));
  }

  /** The detail by id, for the actions that answer with the refreshed booking. */
  async detailById(id: string) {
    return this.detailDto(await this.prisma.booking.findUniqueOrThrow({ where: { id }, include: detailInclude }));
  }
}

