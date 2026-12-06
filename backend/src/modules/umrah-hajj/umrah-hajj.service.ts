import { Injectable, NotFoundException } from '@nestjs/common';
import { santimFromBigInt, type TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { toCsv } from '../../common/csv.js';
import { passportStatus } from '../../common/passport.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import type { departureOpsSchema, departuresQuerySchema } from './umrah-hajj.schemas.js';

/** Bookings that still count for a departure: a lost or cancelled booking holds no seat and travels nowhere. */
const ACTIVE = { stage: { notIn: ['lost', 'cancelled'] } } satisfies Prisma.BookingWhereInput;
const day = (date: Date) => date.toISOString().slice(0, 10);
const startOfToday = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

type FlightDetails = { outbound?: string | null; inbound?: string | null; notes?: string | null };

type Paperwork = { documentsState: string; visaState: string; ticketState: string; traveler: { passportNumber: string | null; passportExpiry: Date | null } };

/** What a traveler still needs before they can go: a valid passport, checked documents, a visa and a ticket (or none needed). Empty when ready. */
function stillNeeded(entry: Paperwork) {
  const needs: ('passport' | 'documents' | 'visa' | 'ticket')[] = [];
  if (passportStatus(entry.traveler) !== 'ok') needs.push('passport');
  if (entry.documentsState !== 'verified') needs.push('documents');
  if (entry.visaState !== 'approved' && entry.visaState !== 'not_needed') needs.push('visa');
  if (entry.ticketState !== 'issued' && entry.ticketState !== 'not_needed') needs.push('ticket');
  return needs;
}

/**
 * The Umrah & Hajj area of the Staff Portal: the operations behind each departure. Which departures are coming and how full they are,
 * who is on one (bookings and travelers, with their documents, visa, ticket and passport state), the internal prices per room type (only
 * for people who may open this area), who leads the group and the flights, and the manifest as a file Excel opens. The seats themselves
 * are the ones kept in Website > Umrah departures; this area reads them and never changes them.
 */
@Injectable()
export class UmrahHajjService {
  constructor(private readonly prisma: PrismaService) {}

  async listDepartures(query: z.output<typeof departuresQuerySchema>) {
    const today = startOfToday();
    const rows = await this.prisma.departure.findMany({
      where: { package: { serviceKey: { in: ['umrah', 'hajj'] } }, departureDate: query.scope === 'upcoming' ? { gte: today } : { lt: today } },
      orderBy: { departureDate: query.scope === 'upcoming' ? 'asc' : 'desc' },
      include: { package: { select: { title: true, serviceKey: true } }, bookings: { where: ACTIVE, select: { travelers: { select: { documentsState: true, visaState: true, ticketState: true, traveler: { select: { passportNumber: true, passportExpiry: true } } } } } } },
    });
    return rows.map((row) => {
      const travelers = row.bookings.flatMap((booking) => booking.travelers);
      return {
        id: row.id,
        service: row.package.serviceKey,
        level: row.package.title as unknown as TranslatedText,
        date: day(row.departureDate),
        returnDate: row.returnDate ? day(row.returnDate) : null,
        status: row.status,
        capacity: row.capacity,
        seatsHeld: row.seatsHeld,
        seatsSold: row.seatsSold,
        seatsLeft: Math.max(0, row.capacity - row.seatsHeld - row.seatsSold),
        bookings: row.bookings.length,
        travelers: travelers.length,
        readyTravelers: travelers.filter((entry) => stillNeeded(entry).length === 0).length,
        groupLeaderName: row.groupLeaderName,
      };
    });
  }

  async getDeparture(id: string) {
    const row = await this.prisma.departure.findUnique({
      where: { id },
      include: {
        package: { select: { title: true, serviceKey: true } },
        priceOptions: { orderBy: { roomType: 'asc' } },
        bookings: {
          where: ACTIVE,
          orderBy: { requestReceivedAt: 'asc' },
          include: { customer: { select: { id: true, name: true, phone: true } }, payments: { where: { status: 'verified' }, select: { amountSantim: true } }, travelers: { include: { traveler: true }, orderBy: { createdAt: 'asc' } } },
        },
      },
    });
    if (!row || !['umrah', 'hajj'].includes(row.package.serviceKey)) throw new NotFoundException({ statusCode: 404, error: 'not_found', message: 'No such departure' });
    const travelers = row.bookings.flatMap((booking) => booking.travelers.map((entry) => ({ booking, entry })));
    const flight = (row.flightDetails ?? {}) as FlightDetails;
    return {
      id: row.id,
      service: row.package.serviceKey,
      level: row.package.title as unknown as TranslatedText,
      date: day(row.departureDate),
      returnDate: row.returnDate ? day(row.returnDate) : null,
      status: row.status,
      capacity: row.capacity,
      seatsHeld: row.seatsHeld,
      seatsSold: row.seatsSold,
      seatsLeft: Math.max(0, row.capacity - row.seatsHeld - row.seatsSold),
      groupLeaderName: row.groupLeaderName,
      groupLeaderPhone: row.groupLeaderPhone,
      outbound: flight.outbound ?? null,
      inbound: flight.inbound ?? null,
      flightNotes: flight.notes ?? null,
      readyTravelers: travelers.filter(({ entry }) => stillNeeded(entry).length === 0).length,
      // Internal prices (decision D1: never on the public website). Only people who may open this area get them.
      prices: row.priceOptions.map((option) => ({ roomType: option.roomType, adultSantim: santimFromBigInt(option.adultSantim), childSantim: option.childSantim === null ? null : santimFromBigInt(option.childSantim), infantSantim: option.infantSantim === null ? null : santimFromBigInt(option.infantSantim) })),
      bookings: row.bookings.map((booking) => {
        const paid = booking.payments.reduce((sum, payment) => sum + santimFromBigInt(payment.amountSantim), 0);
        const total = booking.totalSantim === null ? null : santimFromBigInt(booking.totalSantim);
        return { reference: booking.reference, customer: booking.customer, stage: booking.stage, paymentStatus: booking.paymentStatus, travelers: booking.travelers.length, totalSantim: total, paidSantim: paid };
      }),
      travelers: travelers.map(({ booking, entry }) => ({
        id: entry.id,
        reference: booking.reference,
        fullName: entry.traveler.fullName,
        kind: entry.kind,
        gender: entry.traveler.gender,
        roomType: entry.roomType,
        passportNumber: entry.traveler.passportNumber,
        passportExpiry: entry.traveler.passportExpiry ? day(entry.traveler.passportExpiry) : null,
        passport: passportStatus(entry.traveler),
        documents: entry.documentsState,
        visa: entry.visaState,
        ticket: entry.ticketState,
        needs: stillNeeded(entry),
      })),
    };
  }

  async updateOps(actor: StaffPrincipal, id: string, input: z.output<typeof departureOpsSchema>) {
    const before = await this.prisma.departure.findFirst({ where: { id, package: { serviceKey: { in: ['umrah', 'hajj'] } } } });
    if (!before) throw new NotFoundException({ statusCode: 404, error: 'not_found', message: 'No such departure' });
    const flight = { ...((before.flightDetails ?? {}) as FlightDetails) };
    if (input.outbound !== undefined) flight.outbound = input.outbound;
    if (input.inbound !== undefined) flight.inbound = input.inbound;
    if (input.flightNotes !== undefined) flight.notes = input.flightNotes;
    await this.prisma.departure.update({
      where: { id },
      data: {
        ...(input.groupLeaderName !== undefined ? { groupLeaderName: input.groupLeaderName } : {}),
        ...(input.groupLeaderPhone !== undefined ? { groupLeaderPhone: input.groupLeaderPhone } : {}),
        ...(input.outbound !== undefined || input.inbound !== undefined || input.flightNotes !== undefined ? { flightDetails: flight as Prisma.InputJsonObject } : {}),
      },
    });
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: 'departure.ops_updated', entity: 'departure', entityId: id, summary: { fields: Object.keys(input) } as Prisma.InputJsonObject } });
    return this.getDeparture(id);
  }

  /** The manifest of a departure as a CSV file (opens in Excel): one line per traveler with what the airline, the embassy and the hotels ask for. */
  async manifest(id: string): Promise<{ filename: string; csv: string }> {
    const departure = await this.getDeparture(id);
    const traveler = await this.prisma.bookingTraveler.findMany({ where: { booking: { departureId: id, ...ACTIVE } }, include: { traveler: true, booking: { select: { reference: true } } }, orderBy: [{ booking: { requestReceivedAt: 'asc' } }, { createdAt: 'asc' }] });
    const rows = [
      ['No', 'Booking', 'Full name', 'Gender', 'Date of birth', 'Nationality', 'Passport number', 'Passport expiry', 'Room', 'Documents', 'Visa', 'Ticket'],
      ...traveler.map((entry, index) => [
        index + 1,
        entry.booking.reference,
        entry.traveler.fullName,
        entry.traveler.gender,
        entry.traveler.dateOfBirth ? day(entry.traveler.dateOfBirth) : null,
        entry.traveler.nationality,
        entry.traveler.passportNumber,
        entry.traveler.passportExpiry ? day(entry.traveler.passportExpiry) : null,
        entry.roomType,
        entry.documentsState,
        entry.visaState,
        entry.ticketState,
      ]),
    ];
    return { filename: `manifest-${departure.service}-${departure.date}.csv`, csv: toCsv(rows) };
  }
}
