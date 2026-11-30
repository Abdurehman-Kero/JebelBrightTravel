import { Injectable } from '@nestjs/common';
import { birrToSantim, santimFromBigInt, santimToBigInt } from '@jebel/shared';
import type { z } from 'zod';
import { bad, missing } from '../../common/errors.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import type { inboxQuerySchema, lostSchema, priceSentSchema } from './inbox.schemas.js';

const minutesSince = (date: Date) => Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
const include = { customer: { select: { name: true, phone: true } }, assignee: { select: { id: true, name: true } }, contactedBy: { select: { id: true, name: true } } } satisfies Prisma.BookingInclude;
type Row = Prisma.BookingGetPayload<{ include: typeof include }>;

/**
 * The Staff Portal's Inbox, for everyone who works there: the requests that came in (from the website's "Ask for your price" form) waiting for a
 * price, the Hajj pre-registrations, the messages people sent, and the requests whose price was sent. Staff take a request (it is then theirs),
 * record that a price was sent, or mark it lost with a reason; each step goes to the booking's history and the audit log. The
 * price from the internal list and the full booking page come with the bookings screens; here the amount is what the staff member told the customer.
 */
@Injectable()
export class InboxService {
  constructor(private readonly prisma: PrismaService) {}

  private requestDto(row: Row) {
    const details = (row.details ?? {}) as { summary?: string; callTime?: string; preferred?: string };
    return {
      id: row.id,
      kind: 'request' as const,
      reference: row.reference,
      service: row.serviceKey,
      name: row.customer.name,
      phone: row.customer.phone,
      language: row.language,
      source: row.source,
      summary: details.summary ?? '',
      callTime: details.callTime ?? 'any',
      preferred: details.preferred ?? 'call',
      contactedAt: row.contactedAt,
      contactedVia: row.contactedVia,
      contactedBy: row.contactedBy,
      receivedAt: row.requestReceivedAt,
      waitingMinutes: minutesSince(row.priceSentAt ?? row.requestReceivedAt),
      assignee: row.assignee,
      totalSantim: row.totalSantim === null ? null : santimFromBigInt(row.totalSantim),
      priceSentAt: row.priceSentAt,
    };
  }

  async counts() {
    // What is waiting is what nobody has contacted yet; a contacted request moves to its own tab until its price is sent or it is closed.
    const [price, hajj, followup, messages, sent] = await Promise.all([
      this.prisma.booking.count({ where: { stage: 'new_request', contactedAt: null, serviceKey: { not: 'hajj' } } }),
      this.prisma.booking.count({ where: { stage: 'new_request', contactedAt: null, serviceKey: 'hajj' } }),
      this.prisma.booking.count({ where: { stage: 'new_request', contactedAt: { not: null } } }),
      this.prisma.enquiry.count({ where: { status: 'received' } }),
      this.prisma.booking.count({ where: { stage: 'price_sent' } }),
    ]);
    return { price, hajj, followup, messages, sent, waiting: price + hajj + messages };
  }

  async list(query: z.output<typeof inboxQuerySchema>) {
    const counts = await this.counts();
    if (query.tab === 'messages') {
      const rows = await this.prisma.enquiry.findMany({ where: { status: 'received' }, orderBy: { createdAt: 'asc' }, take: 200, include: { assignee: { select: { id: true, name: true } } } });
      return {
        tab: query.tab,
        counts,
        items: rows.map((row) => ({ id: row.id, kind: 'message' as const, name: row.name, phone: row.phone, service: row.serviceKey, summary: row.message ?? '', language: row.language, receivedAt: row.createdAt, waitingMinutes: minutesSince(row.createdAt), assignee: row.assignee })),
      };
    }
    const where: Prisma.BookingWhereInput =
      query.tab === 'sent'
        ? { stage: 'price_sent' }
        : query.tab === 'followup'
          ? { stage: 'new_request', contactedAt: { not: null } }
          : { stage: 'new_request', contactedAt: null, serviceKey: query.tab === 'hajj' ? 'hajj' : { not: 'hajj' } };
    const rows = await this.prisma.booking.findMany({ where, include, orderBy: query.tab === 'sent' ? { priceSentAt: 'asc' } : query.tab === 'followup' ? { contactedAt: 'asc' } : { requestReceivedAt: 'asc' }, take: 200 });
    return { tab: query.tab, counts, items: rows.map((row) => this.requestDto(row)) };
  }

  private async audit(actor: StaffPrincipal, action: string, entity: string, id: string, summary: Prisma.InputJsonObject = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action, entity, entityId: id, summary } });
  }

  /** One request as the Inbox shows it (the answer after an action on it). */
  async requestById(id: string) {
    return this.requestDto(await this.prisma.booking.findUniqueOrThrow({ where: { id }, include }));
  }

  /** "I will handle it": the request becomes the staff member's. Someone else's request is only taken over by the CEO. */
  async take(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.booking.findUnique({ where: { id }, select: { id: true, stage: true, assigneeId: true } });
    if (!before) return missing('request');
    if (before.stage !== 'new_request') return bad('not_open', 'This request is no longer waiting');
    if (before.assigneeId && before.assigneeId !== actor.id && actor.role !== 'admin') return bad('taken', 'Someone else is already handling this request');
    if (before.assigneeId !== actor.id) {
      await this.prisma.$transaction([
        this.prisma.booking.update({ where: { id }, data: { assigneeId: actor.id } }),
        this.prisma.timelineEvent.create({ data: { bookingId: id, type: 'assignment', actorId: actor.id, visibleToCustomer: false, data: { assigneeId: actor.id } } }),
        this.prisma.auditLog.create({ data: { actorId: actor.id, action: 'inbox.request_taken', entity: 'booking', entityId: id, summary: {} } }),
      ]);
    }
    return this.requestDto(await this.prisma.booking.findUniqueOrThrow({ where: { id }, include }));
  }

  /** Records that a price was sent: a quote (valid as long as the service's quote validity), the booking moves to "price sent". */
  async priceSent(actor: StaffPrincipal, id: string, input: z.output<typeof priceSentSchema>) {
    const before = await this.prisma.booking.findUnique({ where: { id }, select: { id: true, stage: true, assigneeId: true, serviceKey: true, details: true, service: { select: { quoteValidityHours: true } } } });
    if (!before) return missing('request');
    if (before.stage !== 'new_request') return bad('not_open', 'This request is no longer waiting for a price');
    const amount = santimToBigInt(birrToSantim(input.amountBirr));
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      // One conditional statement: two people sending a price at once cannot both win.
      const moved = await tx.booking.updateMany({ where: { id, stage: 'new_request' }, data: { stage: 'price_sent', priceSentAt: now, totalSantim: amount, ...(before.assigneeId ? {} : { assigneeId: actor.id }) } });
      if (moved.count === 0) return bad('not_open', 'This request is no longer waiting for a price');
      const summary = ((before.details ?? {}) as { summary?: string }).summary ?? '';
      await tx.quote.create({
        data: { bookingId: id, version: 1, lines: [{ label: summary.slice(0, 200), quantity: 1, totalSantim: Number(amount) }], totalSantim: amount, validUntil: new Date(now.getTime() + before.service.quoteValidityHours * 3_600_000), status: 'sent', sentAt: now, sentById: actor.id },
      });
      await tx.timelineEvent.create({ data: { bookingId: id, type: 'quote', actorId: actor.id, visibleToCustomer: false, data: { amountSantim: Number(amount) } } });
      await tx.timelineEvent.create({ data: { bookingId: id, type: 'stage_change', actorId: actor.id, visibleToCustomer: true, data: { to: 'price_sent' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'inbox.price_sent', entity: 'booking', entityId: id, summary: {} } });
    });
    return this.requestDto(await this.prisma.booking.findUniqueOrThrow({ where: { id }, include }));
  }

  /** The customer will not book: the request is closed with the reason (it counts in the Reports' lost requests). */
  async lost(actor: StaffPrincipal, id: string, input: z.output<typeof lostSchema>) {
    const now = new Date();
    const closed = await this.prisma.booking.updateMany({ where: { id, stage: { in: ['new_request', 'price_sent'] } }, data: { stage: 'lost', lostReason: input.reason, closedAt: now } });
    if (closed.count === 0) {
      return (await this.prisma.booking.findUnique({ where: { id }, select: { id: true } })) ? bad('not_open', 'This request is already closed') : missing('request');
    }
    await this.prisma.timelineEvent.create({ data: { bookingId: id, type: 'stage_change', actorId: actor.id, visibleToCustomer: false, data: { to: 'lost', reason: input.reason } } });
    await this.audit(actor, 'inbox.request_lost', 'booking', id, { reason: input.reason });
    return { id, stage: 'lost' as const };
  }

  /** A message from the contact form has been answered. */
  async messageHandled(actor: StaffPrincipal, id: string) {
    const done = await this.prisma.enquiry.updateMany({ where: { id, status: 'received' }, data: { status: 'handled', assigneeId: actor.id } });
    if (done.count === 0) return (await this.prisma.enquiry.findUnique({ where: { id }, select: { id: true } })) ? bad('not_open', 'This message was already handled') : missing('message');
    await this.audit(actor, 'inbox.message_handled', 'enquiry', id);
    return { id, status: 'handled' as const };
  }
}
