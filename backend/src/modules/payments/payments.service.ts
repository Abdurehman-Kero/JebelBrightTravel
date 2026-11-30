import { Injectable } from '@nestjs/common';
import { birrToSantim, santimFromBigInt, santimToBigInt } from '@jebel/shared';
import type { z } from 'zod';
import { bad, missing } from '../../common/errors.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { paymentStatusFor } from './payment-status.js';
import type { paymentRecordSchema, paymentRejectSchema, paymentsQuerySchema } from './payments.schemas.js';

export const PAGE_SIZE = 25;
const startOfDayUtc = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
const startOfMonthUtc = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));

const include = { booking: { select: { reference: true, serviceKey: true, totalSantim: true, stage: true, customer: { select: { name: true } } } }, recordedBy: { select: { name: true } }, verifiedBy: { select: { name: true } } } satisfies Prisma.PaymentInclude;
type PaymentRow = Prisma.PaymentGetPayload<{ include: typeof include }>;

/**
 * The Payments area of the Staff Portal: the queue of payments waiting to be verified (someone records a payment; someone ELSE verifies
 * or rejects it, so nobody approves their own entry), the verified and rejected ones, a summary of what was verified today and this
 * month, and recording a payment (a cash receipt or a transfer). Verifying works out the booking's payment status again from the verified
 * payments and adds a step to its history. Every action is written to the audit log.
 */
@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  private dto(row: PaymentRow) {
    return {
      id: row.id,
      reference: row.booking.reference,
      service: row.booking.serviceKey,
      customer: row.booking.customer.name,
      bookingTotalSantim: row.booking.totalSantim === null ? null : santimFromBigInt(row.booking.totalSantim),
      amountSantim: santimFromBigInt(row.amountSantim),
      method: row.method,
      channel: row.channel,
      payerName: row.payerName,
      transactionRef: row.transactionRef,
      status: row.status,
      recordedBy: row.recordedBy?.name ?? null,
      recordedById: row.recordedById,
      verifiedBy: row.verifiedBy?.name ?? null,
      rejectReason: row.rejectReason,
      paidAt: row.paidAt,
      createdAt: row.createdAt,
      verifiedAt: row.verifiedAt,
    };
  }

  async list(query: z.output<typeof paymentsQuerySchema>) {
    const where = { status: query.status } satisfies Prisma.PaymentWhereInput;
    const [rows, total] = await Promise.all([
      this.prisma.payment.findMany({ where, include, orderBy: query.status === 'submitted' ? { createdAt: 'asc' } : { updatedAt: 'desc' }, skip: (query.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
      this.prisma.payment.count({ where }),
    ]);
    return { status: query.status, total, page: query.page, pageSize: PAGE_SIZE, items: rows.map((row) => this.dto(row)), summary: await this.summary() };
  }

  /** What is waiting, and what was verified today and this month (the daily cash and bank summary), in santim. */
  private async summary() {
    const now = new Date();
    const [counts, month] = await Promise.all([
      this.prisma.payment.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.payment.findMany({ where: { status: 'verified', verifiedAt: { gte: startOfMonthUtc(now) } }, select: { amountSantim: true, method: true, verifiedAt: true } }),
    ]);
    const today = startOfDayUtc(now).getTime();
    const total = (rows: typeof month) => ({
      totalSantim: rows.reduce((sum, row) => sum + santimFromBigInt(row.amountSantim), 0),
      byMethod: Object.fromEntries(['bank_transfer', 'mobile_money', 'cash', 'online'].map((method) => [method, rows.filter((row) => row.method === method).reduce((sum, row) => sum + santimFromBigInt(row.amountSantim), 0)])) as Record<string, number>,
    });
    const countOf = (status: string) => counts.find((entry) => entry.status === status)?._count._all ?? 0;
    return { counts: { submitted: countOf('submitted'), verified: countOf('verified'), rejected: countOf('rejected') }, today: total(month.filter((row) => row.verifiedAt && row.verifiedAt.getTime() >= today)), month: total(month) };
  }

  /** Records a payment (a cash receipt, or a transfer the customer told us about). It is "submitted": another person verifies it. */
  async record(actor: StaffPrincipal, input: z.output<typeof paymentRecordSchema>) {
    const booking = await this.prisma.booking.findUnique({ where: { reference: input.reference }, select: { id: true, stage: true } });
    if (!booking) return bad('unknown_booking', 'No booking has this reference');
    if (booking.stage === 'lost' || booking.stage === 'cancelled') return bad('booking_closed', 'This booking is closed');
    const amount = santimToBigInt(birrToSantim(input.amountBirr));
    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: { bookingId: booking.id, amountSantim: amount, method: input.method, channel: input.channel ?? null, payerName: input.payerName ?? null, transactionRef: input.transactionRef ?? null, status: 'submitted', recordedById: actor.id, paidAt: new Date() },
        include,
      });
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'payment', actorId: actor.id, visibleToCustomer: false, data: { paymentId: created.id, amountSantim: Number(amount), status: 'submitted' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'payment.recorded', entity: 'payment', entityId: created.id, summary: { reference: input.reference, method: input.method } } });
      return created;
    });
    return this.dto(payment);
  }

  async verify(actor: StaffPrincipal, id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id }, select: { id: true, bookingId: true, status: true, recordedById: true, amountSantim: true } });
    if (!payment) return missing('payment');
    if (payment.status !== 'submitted') return bad('not_submitted', 'This payment was already checked');
    if (payment.recordedById === actor.id) return bad('own_payment', 'Someone else has to verify a payment you recorded');
    return this.prisma.$transaction(async (tx) => {
      // One conditional statement: two people pressing Verify at once cannot both win.
      const claimed = await tx.payment.updateMany({ where: { id, status: 'submitted' }, data: { status: 'verified', verifiedById: actor.id, verifiedAt: new Date() } });
      if (claimed.count === 0) return bad('not_submitted', 'This payment was already checked');
      const booking = await tx.booking.findUniqueOrThrow({ where: { id: payment.bookingId }, select: { id: true, paymentStatus: true, totalSantim: true, depositSantim: true, stage: true } });
      const verified = await tx.payment.aggregate({ where: { bookingId: booking.id, status: 'verified' }, _sum: { amountSantim: true } });
      const paymentStatus = paymentStatusFor(booking.paymentStatus, booking.totalSantim === null ? null : santimFromBigInt(booking.totalSantim), santimFromBigInt(verified._sum.amountSantim ?? 0n));
      if (paymentStatus !== booking.paymentStatus) await tx.booking.update({ where: { id: booking.id }, data: { paymentStatus } });
      // The deposit is in (the agreed deposit, or any verified money when none was agreed): the booking is confirmed.
      const verifiedSantim = santimFromBigInt(verified._sum.amountSantim ?? 0n);
      const depositSantim = booking.depositSantim === null ? 1 : santimFromBigInt(booking.depositSantim);
      if (booking.stage === 'pending_payment' && verifiedSantim >= depositSantim) {
        const confirmed = await tx.booking.updateMany({ where: { id: booking.id, stage: 'pending_payment' }, data: { stage: 'confirmed' } });
        if (confirmed.count > 0) await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'stage_change', actorId: actor.id, visibleToCustomer: true, data: { from: 'pending_payment', to: 'confirmed' } } });
      }
      await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'payment', actorId: actor.id, visibleToCustomer: false, data: { paymentId: id, amountSantim: Number(payment.amountSantim), status: 'verified' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'payment.verified', entity: 'payment', entityId: id, summary: { paymentStatus } } });
      return this.dto(await tx.payment.findUniqueOrThrow({ where: { id }, include }));
    });
  }

  async reject(actor: StaffPrincipal, id: string, input: z.output<typeof paymentRejectSchema>) {
    const payment = await this.prisma.payment.findUnique({ where: { id }, select: { id: true, bookingId: true, status: true, amountSantim: true } });
    if (!payment) return missing('payment');
    if (payment.status !== 'submitted') return bad('not_submitted', 'This payment was already checked');
    return this.prisma.$transaction(async (tx) => {
      const claimed = await tx.payment.updateMany({ where: { id, status: 'submitted' }, data: { status: 'rejected', verifiedById: actor.id, verifiedAt: new Date(), rejectReason: input.reason } });
      if (claimed.count === 0) return bad('not_submitted', 'This payment was already checked');
      await tx.timelineEvent.create({ data: { bookingId: payment.bookingId, type: 'payment', actorId: actor.id, visibleToCustomer: false, text: input.reason, data: { paymentId: id, amountSantim: Number(payment.amountSantim), status: 'rejected' } } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'payment.rejected', entity: 'payment', entityId: id, summary: {} } });
      return this.dto(await tx.payment.findUniqueOrThrow({ where: { id }, include }));
    });
  }
}
