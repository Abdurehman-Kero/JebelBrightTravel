import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { ChatActionsService } from './chat-actions.service.js';
import { chatClearSchema, chatDeleteSchema, chatEditSchema, chatForwardSchema, chatHistorySchema, chatIdSchema, chatSendSchema } from './chat.schemas.js';
import { ChatService } from './chat.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Chat: open to everyone who signs in (the CEO and every staff member), no area to switch on. */
@Controller('staff/chat')
@UseGuards(StaffAccessGuard)
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly actions: ChatActionsService,
  ) {}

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

  /** Clear the conversation: on my side, or (`alsoThem=true`) on both. */
  @Delete('people/:id/messages')
  clear(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Query({ schema: chatClearSchema }) query: Out<typeof chatClearSchema>) {
    return this.actions.clear(me, id, query.alsoThem);
  }

  /** Send a copy of a message to this person. */
  @Post('people/:id/forward')
  @HttpCode(201)
  forward(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Body({ schema: chatForwardSchema }) body: Out<typeof chatForwardSchema>) {
    return this.actions.forward(me, id, body.messageId);
  }

  @Patch('messages/:id')
  edit(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Body({ schema: chatEditSchema }) body: Out<typeof chatEditSchema>) {
    return this.actions.edit(me, id, body.body);
  }

  @Delete('messages/:id')
  remove(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Query({ schema: chatDeleteSchema }) query: Out<typeof chatDeleteSchema>) {
    return this.actions.remove(me, id, query.for);
  }

  @Post('messages/:id/pin')
  @HttpCode(200)
  pin(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string) {
    return this.actions.pin(me, id);
  }

  @Delete('messages/:id/pin')
  unpin(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string) {
    return this.actions.unpin(me, id);
  }
}
