import { Injectable } from '@nestjs/common';
import type { PackageInclude, TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { fromIsoDay, isoDay, lengthInDays, seatsLeftOf, statusFor } from './departure-fields.js';
import { RevalidateService } from './revalidate.service.js';
import { bad, missing } from './website-errors.js';
import type { departureCreateSchema, departureUpdateSchema } from './website.schemas.js';

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

/**
 * The Umrah departures the website lists, as the Staff Portal edits them: a level (the package), the day it leaves and returns, the
 * seats, the distance of the Makkah hotel and what is included. Until bookings are taken by the system, staff type "seats taken";
 * the status (open, only a few seats, full, or closed = not shown) follows from the seats and from "shown on the website".
 * A departure that bookings refer to cannot be deleted. Every change is audited and tells the website to refresh its departures.
 */
@Injectable()
export class DeparturesContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  private dto(row: Prisma.DepartureGetPayload<{ include: { package: true } }>) {
    return {
      id: row.id,
      levelId: row.packageId,
      level: row.package.title as unknown as TranslatedText,
      date: isoDay(row.departureDate),
      returnDate: row.returnDate ? isoDay(row.returnDate) : null,
      days: lengthInDays(row.departureDate, row.returnDate),
      capacity: row.capacity,
      seatsSold: row.seatsSold,
      /** Held for quotes that are waiting for an answer: set by the booking system, not typed. */
      seatsHeld: row.seatsHeld,
      seatsLeft: seatsLeftOf(row),
      hotelDistanceM: row.hotelDistanceM,
      includes: row.includes as PackageInclude[],
      shown: row.status !== 'closed',
      updatedAt: row.updatedAt,
    };
  }

  private async audit(actor: StaffPrincipal, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.departure.${action}`, entity: 'departure', entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  private async assertLevel(id: string) {
    if (!(await this.prisma.package.findFirst({ where: { id, serviceKey: 'umrah' } }))) bad('unknown_level', 'Choose a level of Umrah');
  }

  async list() {
    const rows = await this.prisma.departure.findMany({ where: { package: { serviceKey: 'umrah' } }, orderBy: [{ departureDate: 'asc' }, { createdAt: 'asc' }], include: { package: true } });
    return rows.map((row) => this.dto(row));
  }

  async create(actor: StaffPrincipal, input: z.output<typeof departureCreateSchema>) {
    await this.assertLevel(input.levelId);
    if (input.returnDate && input.returnDate < input.date) bad('invalid_dates', 'The return date is before the departure date');
    if (input.seatsSold > input.capacity) bad('seats_over_capacity', 'More seats are taken than there are');
    const row = await this.prisma.departure.create({
      data: {
        packageId: input.levelId,
        departureDate: fromIsoDay(input.date),
        returnDate: input.returnDate ? fromIsoDay(input.returnDate) : null,
        capacity: input.capacity,
        seatsSold: input.seatsSold,
        hotelDistanceM: input.hotelDistanceM,
        includes: unique(input.includes),
        status: statusFor(input.shown, input.capacity - input.seatsSold),
      },
      include: { package: true },
    });
    await this.audit(actor, row.id, 'created', { shown: input.shown });
    this.revalidate.notify('departures');
    return this.dto(row);
  }

  async update(actor: StaffPrincipal, id: string, input: z.output<typeof departureUpdateSchema>) {
    const before = await this.prisma.departure.findFirst({ where: { id, package: { serviceKey: 'umrah' } } });
    if (!before) return missing('departure');
    if (input.levelId) await this.assertLevel(input.levelId);
    const date = input.date ?? isoDay(before.departureDate);
    const returnDate = input.returnDate !== undefined ? input.returnDate : before.returnDate ? isoDay(before.returnDate) : null;
    const capacity = input.capacity ?? before.capacity;
    const seatsSold = input.seatsSold ?? before.seatsSold;
    if (returnDate && returnDate < date) bad('invalid_dates', 'The return date is before the departure date');
    // The database refuses it too (seats held + taken may not be above the capacity); say it in words first.
    if (seatsSold + before.seatsHeld > capacity) bad('seats_over_capacity', 'More seats are taken than there are');
    const shown = input.shown ?? before.status !== 'closed';
    const row = await this.prisma.departure.update({
      where: { id },
      data: {
        ...(input.levelId ? { packageId: input.levelId } : {}),
        departureDate: fromIsoDay(date),
        returnDate: returnDate ? fromIsoDay(returnDate) : null,
        capacity,
        seatsSold,
        ...(input.hotelDistanceM !== undefined ? { hotelDistanceM: input.hotelDistanceM } : {}),
        ...(input.includes ? { includes: unique(input.includes) } : {}),
        status: statusFor(shown, capacity - before.seatsHeld - seatsSold),
      },
      include: { package: true },
    });
    await this.audit(actor, id, 'updated', { shown });
    this.revalidate.notify('departures');
    return this.dto(row);
  }

  async remove(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.departure.findFirst({ where: { id, package: { serviceKey: 'umrah' } } });
    if (!before) return missing('departure');
    if ((await this.prisma.booking.count({ where: { departureId: id } })) > 0) bad('in_use', 'Bookings refer to it: hide it instead');
    await this.prisma.departure.delete({ where: { id } });
    await this.audit(actor, id, 'deleted');
    this.revalidate.notify('departures');
  }
}
