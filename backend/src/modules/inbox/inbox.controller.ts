import { Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { BookingsActionsService } from '../bookings/bookings-actions.service.js';
import { contactSchema } from '../bookings/bookings.schemas.js';
import { inboxIdSchema, inboxQuerySchema, lostSchema, priceSentSchema } from './inbox.schemas.js';
import { InboxService } from './inbox.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Inbox: open to everyone who signs in (like Today and Bookings), no area to switch on. */
@Controller('staff/inbox')
@UseGuards(StaffAccessGuard)
export class InboxController {
  constructor(
    private readonly inbox: InboxService,
    private readonly bookings: BookingsActionsService,
  ) {}

  @Get()
  list(@Query({ schema: inboxQuerySchema }) query: Out<typeof inboxQuerySchema>) {
    return this.inbox.list(query);
  }

  /** Only the numbers (the sidebar badge): how many requests and messages are waiting. */
  @Get('counts')
  counts() {
    return this.inbox.counts();
  }

  @Post('requests/:id/take')
  @HttpCode(200)
  take(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: inboxIdSchema }) id: string) {
    return this.inbox.take(actor, id);
  }

  /** "I contacted them" (a call, WhatsApp or Telegram), or taking the tick back: the request moves between "Need contacting" and "Contacted". */
  @Post('requests/:id/contacted')
  @HttpCode(200)
  async contacted(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: inboxIdSchema }) id: string, @Body({ schema: contactSchema }) body: Out<typeof contactSchema>) {
    await this.bookings.contact(actor, { id }, body);
    return this.inbox.requestById(id);
  }

  @Post('requests/:id/price')
  @HttpCode(200)
  priceSent(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: inboxIdSchema }) id: string, @Body({ schema: priceSentSchema }) body: Out<typeof priceSentSchema>) {
    return this.inbox.priceSent(actor, id, body);
  }

  @Post('requests/:id/lost')
  @HttpCode(200)
  lost(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: inboxIdSchema }) id: string, @Body({ schema: lostSchema }) body: Out<typeof lostSchema>) {
    return this.inbox.lost(actor, id, body);
  }

  @Post('messages/:id/handled')
  @HttpCode(200)
  messageHandled(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: inboxIdSchema }) id: string) {
    return this.inbox.messageHandled(actor, id);
  }
}
