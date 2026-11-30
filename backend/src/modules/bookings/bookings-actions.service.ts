import { Injectable } from '@nestjs/common';
import { birrToSantim, checklistComplete, createBookingReference, santimFromBigInt, serviceSaleModes, santimToBigInt, type BookingStage } from '@jebel/shared';
import type { z } from 'zod';
import { bad, missing } from '../../common/errors.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { listPrice } from './bookings.pricing.js';
import type { acceptSchema, contactSchema, departureSchema, entrySchema, lostSchema, newBookingSchema, priceSchema, travelerUpdateSchema } from './bookings.schemas.js';
import { startOfDay } from './bookings.views.js';
import { BookingsService } from './bookings.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** What comes after each stage on the normal way (the two steps that need more than a button are left out: the price and the deposit). */
const nextStage: Partial<Record<BookingStage, BookingStage>> = { confirmed: 'in_progress', in_progress: 'ready_to_travel', ready_to_travel: 'traveling', traveling: 'completed' };
const lateStages: BookingStage[] = ['pending_payment', 'confirmed', 'in_progress', 'ready_to_travel'];
const visaServices = ['umrah', 'hajj', 'visa'];
const ticketServices = ['umrah', 'hajj', 'flight'];

/**
 * What staff do to a booking from its page: send or change the price, record that the customer said yes, move it along, close it (lost before the
 * customer booked, cancelled after), keep notes and calls, and tick off each traveler's documents, visa and ticket. Every move is one conditional
 * statement (two people pressing a button at once cannot both win), goes to the booking's history and to the audit log. The deposit is not here:
 * it is a recorded payment that someone else verifies (Payments), and verifying it confirms the booking.
 */
@Injectable()
export class BookingsActionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookings: BookingsService,
  ) {}

  private async find(reference: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference },
      select: { id: true, stage: true, assigneeId: true, serviceKey: true, totalSantim: true, details: true, service: { select: { quoteValidityHours: true } } },
    });
    return booking ?? missing('booking');
  }

  private touch(tx: Prisma.TransactionClient, id: string, data: Prisma.BookingUpdateInput = {}) {
    return tx.booking.update({ where: { id }, data: { updatedAt: new Date(), ...data } });
  }

  /** Sends the first price (the request moves to "price sent") or a new one (a new version; the old one is replaced). */
  async price(actor: StaffPrincipal, reference: string, input: Out<typeof priceSchema>) {
    const booking = await this.find(reference);
    if (booking.stage !== 'new_request' && booking.stage !== 'price_sent') return bad('not_open', 'The price can only be sent while the request is open');
    const amount = santimToBigInt(birrToSantim(input.amountBirr));
    // The list says what this booking costs when the departure and the rooms are known: a different price needs a reason.
    const listed = await this.listedTotal(booking.id);
    if (listed !== null && Number(amount) !== listed && (input.reason?.length ?? 0) < 3) return bad('reason_needed', 'Write why the price is not the price-list price');
    const now = new Date();
    const validityHours = input.validDays * 24;
    await this.prisma.$transaction(async (tx) => {
      const moved = await tx.booking.updateMany({
        where: { id: booking.id, stage: { in: ['new_request', 'price_sent'] } },
        data: { stage: 'price_sent', priceSentAt: now, totalSantim: amount, updatedAt: now, ...(booking.assigneeId ? {} : { assigneeId: actor.id }) },
      });
      if (moved.count === 0) return bad('not_open', 'The price can only be sent while the request is open');
      const last = await tx.quote.aggregate({ where: { bookingId: booking.id }, _max: { version: true } });
      await tx.quote.updateMany({ where: { bookingId: booking.id, status: 'sent' }, data: { status: 'expired' } });
      const summary = ((booking.details ?? {}) as { summary?: string }).summary ?? '';
      await tx.quote.create({
        data: {
          bookingId: booking.id,
          version: (last._max.version ?? 0) + 1,
          lines: [{ label: summary.slice(0, 200), quantity: 1, totalSantim: Number(amount), ...(listed !== null ? { listSantim: listed } : {}), ...(input.reason ? { changeReason: input.reason } : {}) }],
          totalSantim: amount,
          validUntil: new Date(now.getTime() + validityHours * 3_600_000),
          status: 'sent',
          sentAt: now,
          sentById: actor.id,
        },
      });
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'quote', actorId: actor.id, visibleToCustomer: false, text: input.reason ?? null, data: { amountSantim: Number(amount), validDays: input.validDays } } });
      if (booking.stage === 'new_request') await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'stage_change', actorId: actor.id, visibleToCustomer: true, data: { from: 'new_request', to: 'price_sent' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.price_sent', entity: 'booking', entityId: booking.id, summary: { amountSantim: Number(amount) } } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** The total from the price list for this booking (its departure and its travelers' rooms), or null when the list cannot price it yet. */
  private async listedTotal(bookingId: string): Promise<number | null> {
    const row = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      select: { departure: { select: { priceOptions: true } }, travelers: { include: { traveler: { select: { fullName: true } } } } },
    });
    if (!row?.departure) return null;
    const rows = row.departure.priceOptions.map((option) => ({
      roomType: option.roomType,
      adultSantim: santimFromBigInt(option.adultSantim),
      childSantim: option.childSantim === null ? null : santimFromBigInt(option.childSantim),
      infantSantim: option.infantSantim === null ? null : santimFromBigInt(option.infantSantim),
    }));
    return listPrice(row.travelers.map((entry) => ({ id: entry.id, name: entry.traveler.fullName, kind: entry.kind, roomType: entry.roomType })), rows).totalSantim;
  }

  /** The customer said yes to the sent price: the booking waits for its deposit. */
  async accept(actor: StaffPrincipal, reference: string, input: Out<typeof acceptSchema>) {
    const booking = await this.find(reference);
    if (booking.stage !== 'price_sent') return bad('not_open', 'There is no sent price to accept');
    const quote = await this.prisma.quote.findFirst({ where: { bookingId: booking.id, status: 'sent' }, orderBy: { version: 'desc' } });
    if (!quote) return bad('no_price', 'Send a price first');
    const deposit = input.depositBirr === undefined ? null : santimToBigInt(birrToSantim(input.depositBirr));
    if (deposit !== null && deposit > quote.totalSantim) return bad('deposit_too_big', 'The deposit cannot be more than the price');
    await this.prisma.$transaction(async (tx) => {
      const moved = await tx.booking.updateMany({ where: { id: booking.id, stage: 'price_sent' }, data: { stage: 'pending_payment', totalSantim: quote.totalSantim, depositSantim: deposit, updatedAt: new Date() } });
      if (moved.count === 0) return bad('not_open', 'There is no sent price to accept');
      await tx.quote.update({ where: { id: quote.id }, data: { status: 'accepted', acceptedAt: new Date(), acceptedVia: 'phone', depositSantim: deposit } });
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'stage_change', actorId: actor.id, visibleToCustomer: true, data: { from: 'price_sent', to: 'pending_payment' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.accepted', entity: 'booking', entityId: booking.id, summary: {} } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** Moves the booking one step on. The price and the deposit have their own actions; the checklist must be complete before "ready". */
  async advance(actor: StaffPrincipal, reference: string) {
    const booking = await this.find(reference);
    if (booking.stage === 'new_request' || booking.stage === 'price_sent') return bad('needs_price', 'Send the price and record the answer first');
    if (booking.stage === 'pending_payment') return bad('needs_deposit', 'The deposit has to be recorded and verified first');
    const next = nextStage[booking.stage];
    if (!next) return bad('not_open', 'This booking cannot move on');
    if (booking.stage === 'in_progress') {
      const travelers = await this.prisma.bookingTraveler.findMany({ where: { bookingId: booking.id }, select: { documentsState: true, visaState: true, ticketState: true } });
      if (!checklistComplete(travelers)) return bad('checklist_incomplete', 'Documents, visas and tickets are not complete for every traveler');
    }
    await this.prisma.$transaction(async (tx) => {
      const moved = await tx.booking.updateMany({ where: { id: booking.id, stage: booking.stage }, data: { stage: next, updatedAt: new Date(), ...(next === 'completed' ? { closedAt: new Date() } : {}) } });
      if (moved.count === 0) return bad('not_open', 'Someone else just changed this booking');
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'stage_change', actorId: actor.id, visibleToCustomer: true, data: { from: booking.stage, to: next } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.advanced', entity: 'booking', entityId: booking.id, summary: { to: next } } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** Ticks one step of the checklist for every traveler at once (documents verified, visas approved, tickets issued). */
  async completeStep(actor: StaffPrincipal, reference: string, step: 'documents' | 'visa' | 'tickets') {
    const booking = await this.find(reference);
    if (booking.stage !== 'in_progress' && booking.stage !== 'confirmed') return bad('not_open', 'The checklist is open while the booking is being prepared');
    const where = { bookingId: booking.id };
    await this.prisma.$transaction(async (tx) => {
      if (step === 'documents') await tx.bookingTraveler.updateMany({ where, data: { documentsState: 'verified' } });
      if (step === 'visa') await tx.bookingTraveler.updateMany({ where: { ...where, visaState: { in: ['preparing', 'submitted'] } }, data: { visaState: 'approved' } });
      if (step === 'tickets') await tx.bookingTraveler.updateMany({ where: { ...where, ticketState: 'pending' }, data: { ticketState: 'issued' } });
      await this.touch(tx, booking.id);
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'note', actorId: actor.id, visibleToCustomer: false, data: { checklist: step } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.checklist', entity: 'booking', entityId: booking.id, summary: { step } } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** One traveler's documents, visa and ticket status (the checklist). */
  async updateTraveler(actor: StaffPrincipal, reference: string, travelerEntryId: string, input: Out<typeof travelerUpdateSchema>) {
    const booking = await this.find(reference);
    const entry = await this.prisma.bookingTraveler.findFirst({ where: { id: travelerEntryId, bookingId: booking.id }, select: { id: true } });
    if (!entry) return missing('traveler');
    await this.prisma.$transaction(async (tx) => {
      await tx.bookingTraveler.update({ where: { id: entry.id }, data: input });
      await this.touch(tx, booking.id);
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.traveler_updated', entity: 'booking', entityId: booking.id, summary: input as Prisma.InputJsonObject } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** Chooses the departure the booking is for (or takes it away). It has to be a departure of the booking's service that is still open, or the one it already has. */
  async setDeparture(actor: StaffPrincipal, reference: string, input: Out<typeof departureSchema>) {
    const booking = await this.prisma.booking.findUnique({ where: { reference }, select: { id: true, stage: true, serviceKey: true, departureId: true } });
    if (!booking) return missing('booking');
    if (booking.stage === 'lost' || booking.stage === 'cancelled' || booking.stage === 'completed' || booking.stage === 'traveling') return bad('not_open', 'The departure cannot be changed any more');
    let date: string | null = null;
    let packageId: string | null = null;
    if (input.departureId) {
      const departure = await this.prisma.departure.findUnique({ where: { id: input.departureId }, select: { id: true, departureDate: true, status: true, packageId: true, package: { select: { serviceKey: true } } } });
      if (!departure) return missing('departure');
      if (departure.package.serviceKey !== booking.serviceKey) return bad('departure_mismatch', 'This departure is for another service');
      const keeps = departure.id === booking.departureId;
      if (!keeps && (departure.status === 'closed' || departure.status === 'full')) return bad('departure_closed', 'This departure is closed or full');
      if (!keeps && departure.departureDate < startOfDay(new Date())) return bad('departure_past', 'This departure has already left');
      date = departure.departureDate.toISOString().slice(0, 10);
      packageId = departure.packageId;
    }
    await this.prisma.$transaction(async (tx) => {
      await this.touch(tx, booking.id, { departure: input.departureId ? { connect: { id: input.departureId } } : { disconnect: true }, package: packageId ? { connect: { id: packageId } } : { disconnect: true } });
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'note', actorId: actor.id, visibleToCustomer: false, data: { departure: date } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.departure', entity: 'booking', entityId: booking.id, summary: { date } } });
    });
    return this.bookings.detailById(booking.id);
  }

  /**
   * "I contacted the customer": a call, WhatsApp or Telegram. The tick (when, how, who) is what the CEO checks; it also answers the reply timer.
   * `done: false` takes it back. The person who contacts an unassigned request takes it.
   */
  async contact(actor: StaffPrincipal, where: { id: string } | { reference: string }, input: Out<typeof contactSchema>) {
    const booking = await this.prisma.booking.findUnique({ where, select: { id: true, stage: true, assigneeId: true } });
    if (!booking) return missing('booking');
    if (booking.stage === 'lost' || booking.stage === 'cancelled' || booking.stage === 'completed') return bad('not_open', 'This booking is closed');
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: booking.id },
        data: input.done
          ? { contactedAt: now, contactedVia: input.via, contactedBy: { connect: { id: actor.id } }, updatedAt: now, ...(booking.assigneeId ? {} : { assignee: { connect: { id: actor.id } } }) }
          : { contactedAt: null, contactedVia: null, contactedBy: { disconnect: true }, updatedAt: now },
      });
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: input.done ? 'call' : 'note', actorId: actor.id, visibleToCustomer: false, data: input.done ? { contacted: true, via: input.via } : { contacted: false } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: input.done ? 'booking.contacted' : 'booking.contact_undone', entity: 'booking', entityId: booking.id, summary: input.done ? { via: input.via } : {} } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** Closes the booking: lost while it is still a request, cancelled after the customer said yes. A reason is required. */
  async lost(actor: StaffPrincipal, reference: string, input: Out<typeof lostSchema>) {
    const booking = await this.find(reference);
    const now = new Date();
    const isRequest = booking.stage === 'new_request' || booking.stage === 'price_sent';
    if (!isRequest && !lateStages.includes(booking.stage)) return bad('not_open', 'This booking is already closed');
    await this.prisma.$transaction(async (tx) => {
      const closed = isRequest
        ? await tx.booking.updateMany({ where: { id: booking.id, stage: { in: ['new_request', 'price_sent'] } }, data: { stage: 'lost', lostReason: input.reason, closedAt: now, updatedAt: now } })
        : await tx.booking.updateMany({ where: { id: booking.id, stage: { in: lateStages } }, data: { stage: 'cancelled', cancelReason: input.reason, closedAt: now, updatedAt: now } });
      if (closed.count === 0) return bad('not_open', 'This booking is already closed');
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'stage_change', actorId: actor.id, visibleToCustomer: false, data: { from: booking.stage, to: isRequest ? 'lost' : 'cancelled', reason: input.reason } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: isRequest ? 'booking.lost' : 'booking.cancelled', entity: 'booking', entityId: booking.id, summary: { reason: input.reason } } });
    });
    return this.bookings.detailById(booking.id);
  }

  /** A note, or what was said on a call, in the booking's history. */
  async addEntry(actor: StaffPrincipal, reference: string, input: Out<typeof entrySchema>) {
    const booking = await this.find(reference);
    await this.prisma.$transaction(async (tx) => {
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: input.kind, actorId: actor.id, visibleToCustomer: false, text: input.text } });
      await this.touch(tx, booking.id);
    });
    return this.bookings.detailById(booking.id);
  }

  /** "I will handle it" from the booking page (the CEO may take it over from someone). */
  async assign(actor: StaffPrincipal, reference: string) {
    const booking = await this.find(reference);
    if (booking.assigneeId && booking.assigneeId !== actor.id && actor.role !== 'admin') return bad('taken', 'Someone else is already handling this booking');
    if (booking.assigneeId !== actor.id) {
      await this.prisma.$transaction(async (tx) => {
        await this.touch(tx, booking.id, { assignee: { connect: { id: actor.id } } });
        await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'assignment', actorId: actor.id, visibleToCustomer: false, data: { assigneeId: actor.id } } });
        await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.assigned', entity: 'booking', entityId: booking.id, summary: {} } });
      });
    }
    return this.bookings.detailById(booking.id);
  }

  /** A booking made by staff (a walk-in or a call): the customer is found by phone, the booking starts as a request that is theirs. */
  async create(actor: StaffPrincipal, input: Out<typeof newBookingSchema>) {
    const saleMode = serviceSaleModes[input.service];
    for (let attempt = 1; ; attempt += 1) {
      try {
        const id = await this.prisma.$transaction(async (tx) => {
          const existing = await tx.customer.findUnique({ where: { phone: input.phone } });
          const customer = existing ?? (await tx.customer.create({ data: { name: input.name, phone: input.phone, language: input.language } }));
          const booking = await tx.booking.create({
            data: { reference: createBookingReference(), serviceKey: input.service, saleMode, customerId: customer.id, stage: 'new_request', source: input.source, language: input.language, assigneeId: actor.id, details: { summary: input.summary, via: 'staff' } },
          });
          for (const name of input.travelers) {
            const traveler = await tx.traveler.create({ data: { customerId: customer.id, fullName: name } });
            await tx.bookingTraveler.create({
              data: {
                bookingId: booking.id,
                travelerId: traveler.id,
                visaState: visaServices.includes(input.service) ? 'preparing' : 'not_needed',
                ticketState: ticketServices.includes(input.service) ? 'pending' : 'not_needed',
              },
            });
          }
          await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'created', actorId: actor.id, visibleToCustomer: true, data: { source: input.source } } });
          await tx.auditLog.create({ data: { actorId: actor.id, action: 'booking.created', entity: 'booking', entityId: booking.id, summary: { service: input.service } } });
          return booking.id;
        });
        return this.bookings.detailById(id);
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && attempt < 5) continue;
        throw error;
      }
    }
  }
}
