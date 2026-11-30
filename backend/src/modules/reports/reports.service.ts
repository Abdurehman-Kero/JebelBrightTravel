import { Injectable } from '@nestjs/common';
import { santimFromBigInt, type TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { toCsv } from '../../common/csv.js';
import { PrismaService } from '../../database/prisma.service.js';
import { buildReport, WON_STAGES } from './reports.calc.js';
import type { reportQuerySchema } from './reports.schemas.js';

const DAY = 86_400_000;
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** The period of a query as instants: from the start of `from` to the end of `to` (UTC days); default: the last 90 days up to today. */
export function periodOf(query: z.output<typeof reportQuerySchema>, now: Date = new Date()) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const to = query.to ? new Date(`${query.to}T00:00:00Z`) : today;
  const from = query.from ? new Date(`${query.from}T00:00:00Z`) : new Date(to.getTime() - 89 * DAY);
  return { from, to, end: new Date(to.getTime() + DAY), label: { from: isoDay(from), to: isoDay(to) } };
}

/**
 * The Reports area of the Staff Portal: how the business is doing over a period (requests, bookings won and lost with reasons, conversion,
 * time to price, money verified), and what is outstanding, how full the coming departures are and who has how much open work (those
 * three are "now", not about the period). The sums are worked out in `reports.calc.ts`. Internal money figures: staff with the Reports
 * area only (decision D1: no prices on the website).
 */
@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(query: z.output<typeof reportQuerySchema>) {
    const period = periodOf(query);
    const [bookings, payments, owing, departures, workload] = await Promise.all([
      this.prisma.booking.findMany({ where: { requestReceivedAt: { gte: period.from, lt: period.end } }, select: { serviceKey: true, stage: true, totalSantim: true, requestReceivedAt: true, priceSentAt: true, lostReason: true } }),
      this.prisma.payment.findMany({ where: { status: 'verified', verifiedAt: { gte: period.from, lt: period.end } }, select: { amountSantim: true, method: true, verifiedAt: true } }),
      this.prisma.booking.findMany({ where: { stage: { in: ['pending_payment', ...WON_STAGES.filter((stage) => stage !== 'completed')] }, totalSantim: { not: null } }, select: { totalSantim: true, payments: { where: { status: 'verified' }, select: { amountSantim: true } } } }),
      this.prisma.departure.findMany({ where: { departureDate: { gte: new Date(Date.now() - DAY) }, package: { serviceKey: { in: ['umrah', 'hajj'] } } }, orderBy: { departureDate: 'asc' }, take: 12, include: { package: { select: { title: true } } } }),
      this.prisma.booking.groupBy({ by: ['assigneeId'], where: { stage: { notIn: ['lost', 'cancelled', 'completed'] } }, _count: { _all: true } }),
    ]);
    const report = buildReport(
      bookings.map((booking) => ({ ...booking, totalSantim: booking.totalSantim === null ? null : santimFromBigInt(booking.totalSantim) })),
      payments.map((payment) => ({ ...payment, amountSantim: santimFromBigInt(payment.amountSantim), verifiedAt: payment.verifiedAt! })),
    );
    const names = new Map((await this.prisma.staffUser.findMany({ where: { id: { in: workload.flatMap((entry) => (entry.assigneeId ? [entry.assigneeId] : [])) } }, select: { id: true, name: true } })).map((person) => [person.id, person.name]));
    return {
      period: period.label,
      ...report,
      outstandingSantim: owing.reduce((total, booking) => total + Math.max(0, santimFromBigInt(booking.totalSantim!) - booking.payments.reduce((paid, payment) => paid + santimFromBigInt(payment.amountSantim), 0)), 0),
      departureLoad: departures.map((departure) => ({ id: departure.id, level: departure.package.title as unknown as TranslatedText, date: isoDay(departure.departureDate), capacity: departure.capacity, seatsHeld: departure.seatsHeld, seatsSold: departure.seatsSold })),
      workload: workload.map((entry) => ({ staff: entry.assigneeId ? (names.get(entry.assigneeId) ?? '?') : null, open: entry._count._all })).sort((a, b) => b.open - a.open),
    };
  }

  /** The bookings requested in the period as a file Excel opens (one line each, money in birr). */
  async bookingsCsv(query: z.output<typeof reportQuerySchema>): Promise<{ filename: string; csv: string }> {
    const period = periodOf(query);
    const rows = await this.prisma.booking.findMany({
      where: { requestReceivedAt: { gte: period.from, lt: period.end } },
      orderBy: { requestReceivedAt: 'asc' },
      include: { customer: { select: { name: true, phone: true } }, assignee: { select: { name: true } }, payments: { where: { status: 'verified' }, select: { amountSantim: true } } },
    });
    const birr = (santim: number | null) => (santim === null ? null : santim / 100);
    const csv = toCsv([
      ['Reference', 'Service', 'Stage', 'Payment', 'Total (ETB)', 'Paid (ETB)', 'Customer', 'Phone', 'Assigned to', 'Requested', 'Price sent', 'Lost reason'],
      ...rows.map((row) => [row.reference, row.serviceKey, row.stage, row.paymentStatus, birr(row.totalSantim === null ? null : santimFromBigInt(row.totalSantim)), birr(row.payments.reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0)), row.customer.name, row.customer.phone, row.assignee?.name, row.requestReceivedAt, row.priceSentAt, row.lostReason]),
    ]);
    return { filename: `bookings-${period.label.from}-to-${period.label.to}.csv`, csv };
  }
}
