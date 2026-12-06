import { Body, Controller, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { BookingsActionsService } from './bookings-actions.service.js';
import { BookingsDashboard } from './bookings.dashboard.js';
import { acceptSchema, activityQuerySchema, bookingsQuerySchema, contactSchema, departureSchema, entrySchema, idSchema, lostSchema, newBookingSchema, priceSchema, referenceSchema, travelerUpdateSchema } from './bookings.schemas.js';
import { BookingsService } from './bookings.service.js';

type Out<T extends z.ZodType> = z.output<T>;
const stepSchema = z.enum(['documents', 'visa', 'tickets']);

/** The Staff Portal's Bookings, Today and booking page: open to everyone who signs in (like the Inbox), no area to switch on. */
@Controller('staff/bookings')
@UseGuards(StaffAccessGuard)
export class BookingsController {
  constructor(
    private readonly bookings: BookingsService,
    private readonly actions: BookingsActionsService,
    private readonly dashboard: BookingsDashboard,
  ) {}

  @Get()
  list(@CurrentUser() user: StaffPrincipal, @Query({ schema: bookingsQuerySchema }) query: Out<typeof bookingsQuerySchema>) {
    return this.bookings.list(user.id, query);
  }

  @Get('today')
  today(@CurrentUser() user: StaffPrincipal) {
    return this.bookings.today(user.id);
  }

  @Get('activity')
  activity(@Query({ schema: activityQuerySchema }) query: Out<typeof activityQuerySchema>) {
    return this.dashboard.activity(query.page);
  }

  @Post()
  create(@CurrentUser() actor: StaffPrincipal, @Body({ schema: newBookingSchema }) body: Out<typeof newBookingSchema>) {
    return this.actions.create(actor, body);
  }

  @Get(':reference')
  detail(@Param('reference', { schema: referenceSchema }) reference: string) {
    return this.bookings.detail(reference);
  }

  @Post(':reference/price')
  @HttpCode(200)
  price(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: priceSchema }) body: Out<typeof priceSchema>) {
    return this.actions.price(actor, reference, body);
  }

  @Post(':reference/accept')
  @HttpCode(200)
  accept(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: acceptSchema }) body: Out<typeof acceptSchema>) {
    return this.actions.accept(actor, reference, body);
  }

  @Post(':reference/advance')
  @HttpCode(200)
  advance(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string) {
    return this.actions.advance(actor, reference);
  }

  @Post(':reference/checklist/:step')
  @HttpCode(200)
  completeStep(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Param('step', { schema: stepSchema }) step: z.output<typeof stepSchema>) {
    return this.actions.completeStep(actor, reference, step);
  }

  @Patch(':reference/travelers/:travelerId')
  updateTraveler(
    @CurrentUser() actor: StaffPrincipal,
    @Param('reference', { schema: referenceSchema }) reference: string,
    @Param('travelerId', { schema: idSchema }) travelerId: string,
    @Body({ schema: travelerUpdateSchema }) body: Out<typeof travelerUpdateSchema>,
  ) {
    return this.actions.updateTraveler(actor, reference, travelerId, body);
  }

  /** The departures this booking could be for (the picker on the booking page). */
  @Get(':reference/departures')
  departures(@Param('reference', { schema: referenceSchema }) reference: string) {
    return this.bookings.departures(reference);
  }

  @Post(':reference/departure')
  @HttpCode(200)
  setDeparture(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: departureSchema }) body: Out<typeof departureSchema>) {
    return this.actions.setDeparture(actor, reference, body);
  }

  /** The "I contacted the customer" tick (or taking it back). */
  @Post(':reference/contacted')
  @HttpCode(200)
  contacted(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: contactSchema }) body: Out<typeof contactSchema>) {
    return this.actions.contact(actor, { reference }, body);
  }

  @Post(':reference/lost')
  @HttpCode(200)
  lost(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: lostSchema }) body: Out<typeof lostSchema>) {
    return this.actions.lost(actor, reference, body);
  }

  @Post(':reference/entries')
  @HttpCode(200)
  addEntry(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string, @Body({ schema: entrySchema }) body: Out<typeof entrySchema>) {
    return this.actions.addEntry(actor, reference, body);
  }

  @Post(':reference/assign')
  @HttpCode(200)
  assign(@CurrentUser() actor: StaffPrincipal, @Param('reference', { schema: referenceSchema }) reference: string) {
    return this.actions.assign(actor, reference);
  }
}
