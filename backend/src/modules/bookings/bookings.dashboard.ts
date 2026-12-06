import { Injectable } from '@nestjs/common';
import { addisDate, startOfAddisDay } from '../../common/addis-day.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';

export const ACTIVITY_PAGE_SIZE = 25;
/** The things that happened that are worth showing: not every file or message line. */
const shownTypes: Prisma.TimelineEventWhereInput = { type: { in: ['created', 'stage_change', 'quote', 'payment', 'note', 'call'] } };
const eventInclude = {
  actor: { select: { name: true } },
  booking: { select: { reference: true, customer: { select: { name: true } } } },
} satisfies Prisma.TimelineEventInclude;
const named = { booking: { select: { reference: true, customer: { select: { name: true } } } } } as const;

const eventDto = (event: Prisma.TimelineEventGetPayload<{ include: typeof eventInclude }>) => ({
  id: event.id,
  type: event.type,
  who: event.actor?.name ?? null,
  reference: event.booking.reference,
  customer: event.booking.customer.name,
  text: event.text,
  data: event.data as Record<string, unknown> | null,
  createdAt: event.createdAt,
});

export type DoneKind = 'contacted' | 'priced' | 'docs';

/** What the Dashboard shows besides the numbers: what happened lately, what the signed-in person finished today, and today at a glance. */
@Injectable()
export class BookingsDashboard {
  constructor(private readonly prisma: PrismaService) {}

  async latest(take: number) {
    const events = await this.prisma.timelineEvent.findMany({ where: shownTypes, orderBy: { createdAt: 'desc' }, take, include: eventInclude });
    return events.map(eventDto);
  }

  /** Everything that happened, newest first, a page at a time ("See all"). */
  async activity(page: number) {
    const [total, events] = await Promise.all([
      this.prisma.timelineEvent.count({ where: shownTypes }),
      this.prisma.timelineEvent.findMany({ where: shownTypes, orderBy: { createdAt: 'desc' }, skip: (page - 1) * ACTIVITY_PAGE_SIZE, take: ACTIVITY_PAGE_SIZE, include: eventInclude }),
    ]);
    return { page, pageSize: ACTIVITY_PAGE_SIZE, total, items: events.map(eventDto) };
  }

  /** What this person finished today: customers contacted, prices sent and documents checked. One line per booking and kind, newest first. */
  async completed(userId: string, now: Date) {
    const since = startOfAddisDay(now);
    const [contacted, priced, documents] = await Promise.all([
      this.prisma.booking.findMany({ where: { contactedById: userId, contactedAt: { gte: since } }, orderBy: { contactedAt: 'desc' }, take: 5, select: { reference: true, contactedAt: true, customer: { select: { name: true } } } }),
      this.prisma.quote.findMany({ where: { sentById: userId, sentAt: { gte: since } }, orderBy: { sentAt: 'desc' }, take: 5, include: named }),
      this.prisma.document.findMany({ where: { verifiedById: userId, status: 'verified', updatedAt: { gte: since }, bookingId: { not: null } }, orderBy: { updatedAt: 'desc' }, take: 20, include: named }),
    ]);
    const all = [
      ...contacted.map((row) => ({ kind: 'contacted' as DoneKind, reference: row.reference, name: row.customer.name, at: row.contactedAt! })),
      ...priced.map((row) => ({ kind: 'priced' as DoneKind, reference: row.booking.reference, name: row.booking.customer.name, at: row.sentAt! })),
      ...documents.map((row) => ({ kind: 'docs' as DoneKind, reference: row.booking!.reference, name: row.booking!.customer.name, at: row.updatedAt })),
    ].sort((a, b) => b.at.getTime() - a.at.getTime());
    const seen = new Set<string>();
    return all.filter((entry) => !seen.has(`${entry.kind}-${entry.reference}`) && seen.add(`${entry.kind}-${entry.reference}`)).slice(0, 5);
  }

  /** Today at a glance: requests that came in, things that happened, and how long the signed-in person has been working in the portal. */
  async overview(userId: string, now: Date) {
    const since = startOfAddisDay(now);
    const [newBookings, activities, active] = await Promise.all([
      this.prisma.booking.count({ where: { createdAt: { gte: since } } }),
      this.prisma.timelineEvent.count({ where: { createdAt: { gte: since } } }),
      this.prisma.staffActivityDay.findUnique({ where: { staffUserId_day: { staffUserId: userId, day: new Date(addisDate(now)) } } }),
    ]);
    return { newBookings, activities, activeMinutes: Math.floor((active?.activeSeconds ?? 0) / 60) };
  }
}
