import { Body, Controller, Delete, Get, Headers, HttpCode, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-node';
import { Readable } from 'node:stream';
import type { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { ChatActionsService } from './chat-actions.service.js';
import { ChatFilesService } from './chat-files.service.js';
import { MAX_CHAT_BYTES } from './chat-files.js';
import { chatAttachFieldsSchema, chatClearSchema, chatDeleteSchema, chatEditSchema, chatForwardSchema, chatHistorySchema, chatIdSchema, chatSendSchema, chatFileQuerySchema } from './chat.schemas.js';
import { ChatService } from './chat.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Chat: open to everyone who signs in (the CEO and every staff member), no area to switch on. */
@Controller('staff/chat')
@UseGuards(StaffAccessGuard)
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly actions: ChatActionsService,
    private readonly files: ChatFilesService,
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

  /** Sends a file or a voice note (multipart: `file`, `kind`, `seconds`, an optional caption `body` and `replyToId`; at most 10 MB). */
  @Post('people/:id/attachments')
  @HttpCode(201)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_CHAT_BYTES, files: 1 } }))
  attach(
    @CurrentUser() me: StaffPrincipal,
    @Param('id', { schema: chatIdSchema }) id: string,
    @UploadedFile() file: { buffer: Buffer; originalname?: string } | undefined,
    @Body({ schema: chatAttachFieldsSchema }) fields: Out<typeof chatAttachFieldsSchema>,
  ) {
    return this.files.send(me, id, file, fields);
  }

  /** The file of a message, for the two people only: a picture or a voice note opens in the page, any other file is downloaded. Supports Range so a voice note can be skipped through. */
  @Get('messages/:id/file')
  async file(@CurrentUser() me: StaffPrincipal, @Param('id', { schema: chatIdSchema }) id: string, @Query({ schema: chatFileQuerySchema }) query: Out<typeof chatFileQuerySchema>, @Headers('range') rangeHeader?: string) {
    const first = await this.files.open(me, id);
    const range = parseRange(rangeHeader, first.size);
    const { file, mime, name, size, inline } = range && range !== 'invalid' ? (first.file.body.destroy(), await this.files.open(me, id, range)) : first;
    if (range === 'invalid') {
      file.body.destroy();
      return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    }
    const partial = range && file.range;
    const headers: Record<string, string> = {
      'content-type': mime,
      'content-length': String(partial ? file.range!.end - file.range!.start + 1 : size),
      'content-disposition': `${inline && !query.download ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`,
      'cache-control': 'private, no-store',
      'accept-ranges': 'bytes',
      'x-content-type-options': 'nosniff',
      // Nothing a person sends can run scripts or load anything inside the portal, even if a browser opened it as a page.
      'content-security-policy': "default-src 'none'; sandbox",
    };
    if (partial) headers['content-range'] = `bytes ${file.range!.start}-${file.range!.end}/${size}`;
    return new Response(Readable.toWeb(file.body) as ReadableStream, { status: partial ? 206 : 200, headers });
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

/** `Range: bytes=a-b` (or `bytes=-n`, the last n bytes) as the storage wants it; nothing when there is no usable header, `invalid` when it is past the end. */
export function parseRange(header: string | undefined, size: number): { start: number; end?: number } | { suffix: number } | 'invalid' | undefined {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (match[1] === '' && match[2] === '')) return undefined;
  if (match[1] === '') return Number(match[2]) === 0 ? 'invalid' : { suffix: Number(match[2]) };
  const start = Number(match[1]);
  if (start >= size) return 'invalid';
  return match[2] === '' ? { start } : { start, end: Math.min(Number(match[2]), size - 1) };
}
