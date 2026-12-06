import { Injectable, NotFoundException } from '@nestjs/common';
import { santimFromBigInt, type TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { passportStatus } from '../../common/passport.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import type { customerUpdateSchema, customersQuerySchema } from './customers.schemas.js';
import { phoneSearchDigits } from '../../common/phone-search.js';

export const PAGE_SIZE = 25;

/**
 * The agency's customers for the Staff Portal's Customers area: who they are, their travelers (family) with passport warnings and every
 * booking they made. Staff correct a name, email, language, city and the notes; every correction is written to the audit log. The phone
 * number is the customer's identity (the tracking page asks for it) and is never edited here.
 */
@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: z.output<typeof customersQuerySchema>) {
    const q = query.q?.trim();
    const phone = q ? phoneSearchDigits(q) : [];
    const where: Prisma.CustomerWhereInput = q
      ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }, ...phone.map((piece) => ({ phone: { contains: piece } }))] }
      : {};
    const [rows, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { name: 'asc' }],
        skip: (query.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: { _count: { select: { bookings: true, travelers: true } }, bookings: { orderBy: { requestReceivedAt: 'desc' }, take: 1, select: { requestReceivedAt: true, reference: true, serviceKey: true, stage: true } } },
      }),
      this.prisma.customer.count({ where }),
    ]);
    return {
      total,
      page: query.page,
      pageSize: PAGE_SIZE,
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email,
        language: row.language,
        source: row.source,
        bookingCount: row._count.bookings,
        travelerCount: row._count.travelers,
        lastBooking: row.bookings[0] ?? null,
      })),
    };
  }

  async get(id: string) {
    const row = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        travelers: { orderBy: { createdAt: 'asc' } },
        bookings: {
          orderBy: { requestReceivedAt: 'desc' },
          include: { departure: { include: { package: { select: { title: true } } } }, payments: { where: { status: 'verified' }, select: { amountSantim: true } }, _count: { select: { travelers: true } } },
        },
      },
    });
    if (!row) throw new NotFoundException({ statusCode: 404, error: 'not_found', message: 'No such customer' });
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      language: row.language,
      city: row.city,
      country: row.country,
      source: row.source,
      notes: row.notes,
      consentAt: row.consentAt,
      createdAt: row.createdAt,
      travelers: row.travelers.map((traveler) => ({
        id: traveler.id,
        fullName: traveler.fullName,
        gender: traveler.gender,
        relation: traveler.relation,
        nationality: traveler.nationality,
        dateOfBirth: traveler.dateOfBirth ? traveler.dateOfBirth.toISOString().slice(0, 10) : null,
        passportNumber: traveler.passportNumber,
        passportExpiry: traveler.passportExpiry ? traveler.passportExpiry.toISOString().slice(0, 10) : null,
        passport: passportStatus(traveler),
      })),
      bookings: row.bookings.map((booking) => {
        const paid = booking.payments.reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0);
        const total = booking.totalSantim === null ? null : santimFromBigInt(booking.totalSantim);
        return {
          reference: booking.reference,
          service: booking.serviceKey,
          stage: booking.stage,
          paymentStatus: booking.paymentStatus,
          travelers: booking._count.travelers,
          totalSantim: total,
          paidSantim: paid,
          requestReceivedAt: booking.requestReceivedAt,
          departureDate: booking.departure ? booking.departure.departureDate.toISOString().slice(0, 10) : null,
          package: booking.departure ? (booking.departure.package.title as unknown as TranslatedText) : null,
        };
      }),
    };
  }

  async update(actor: StaffPrincipal, id: string, input: z.output<typeof customerUpdateSchema>) {
    const before = await this.prisma.customer.findUnique({ where: { id } });
    if (!before) throw new NotFoundException({ statusCode: 404, error: 'not_found', message: 'No such customer' });
    const changed = Object.keys(input).filter((field) => (input as Record<string, unknown>)[field] !== (before as Record<string, unknown>)[field]);
    if (changed.length > 0) {
      await this.prisma.customer.update({ where: { id }, data: input });
      // The audit log says which fields were corrected, never what they were (a customer's notes are private).
      await this.prisma.auditLog.create({ data: { actorId: actor.id, action: 'customer.updated', entity: 'customer', entityId: id, summary: { fields: changed } as Prisma.InputJsonObject } });
    }
    return this.get(id);
  }
}
