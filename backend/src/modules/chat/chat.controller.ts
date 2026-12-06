import { Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { chatHistorySchema, chatIdSchema, chatSendSchema } from './chat.schemas.js';
import { ChatService } from './chat.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Chat: open to everyone who signs in (the CEO and every staff member), no area to switch on. */
@Controller('staff/chat')
@UseGuards(StaffAccessGuard)
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  /** Everyone else, with the last message, the unread count and when they were last seen. */
  @Get('people')
  people(@CurrentUser() me: StaffPrincipal) {
    return this.chat.people(me);
  }

  /** Only the number of unread messages (the badge). */
  @Get('unread')
  unread(@CurrentUser() me: StaffPrincipal) {
    return this.chat.unread(me);
  }

  @Get('people/:id/messages')
  messages(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Query({ schema: chatHistorySchema }) query: Out<typeof chatHistorySchema>) {
    return this.chat.messages(me, id, query.before);
  }

  @Post('people/:id/messages')
  @HttpCode(201)
  send(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Body({ schema: chatSendSchema }) body: Out<typeof chatSendSchema>) {
    return this.chat.send(me, id, body);
  }

  @Post('people/:id/read')
  @HttpCode(200)
  read(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string) {
    return this.chat.markRead(me, id);
  }
}
