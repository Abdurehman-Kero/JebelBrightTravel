import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError, type StorageRange } from '@nestjs/storage';
import type { z } from 'zod';
import { bad, missing } from '../../common/errors.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { cleanFileName, detectFile, detectVoice } from './chat-files.js';
import type { chatAttachFieldsSchema } from './chat.schemas.js';
import { assertReply, findPeer, toDto, visibleTo, withReply } from './chat.shared.js';

/**
 * Files and voice notes in the Chat. The file lives in the PRIVATE disk under a random name (never the real name, never public); the message keeps
 * the name, type and size. Only the two people of the conversation can read it, through a signed-in request, and only while the message is still on
 * their side. When a message is really deleted (for everyone, by both, or the conversation is cleared on both sides) the file is deleted with it.
 */
@Injectable()
export class ChatFilesService {
  private readonly logger = new Logger(ChatFilesService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('documents') private readonly disk: StorageDisk,
  ) {}

  /** Sends a file or a voice note (with an optional caption for a file) to one person. */
  async send(me: StaffPrincipal, peerId: string, file: { buffer: Buffer; originalname?: string } | undefined, fields: z.output<typeof chatAttachFieldsSchema>) {
    if (!file?.buffer?.length) return bad('no_file', 'Choose a file to send');
    await findPeer(this.prisma, me, peerId);
    if (fields.replyToId) await assertReply(this.prisma, me, peerId, fields.replyToId);
    const name = cleanFileName(file.originalname);
    const voice = fields.kind === 'voice';
    const kind = voice ? detectVoice(file.buffer) : detectFile(file.buffer, name);
    if (!kind) return bad('unsupported_file', voice ? 'That is not a voice recording' : 'This kind of file cannot be sent');
    const key = `chat-${randomUUID()}.${kind.ext}`;
    await this.disk.put(key, file.buffer, { contentType: kind.mime, cacheControl: 'private, no-store' });
    try {
      const row = await this.prisma.chatMessage.create({
        data: {
          senderId: me.id,
          recipientId: peerId,
          body: voice ? '' : (fields.body ?? ''),
          replyToId: fields.replyToId ?? null,
          attachmentKey: key,
          attachmentKind: voice ? 'voice' : 'file',
          attachmentName: voice ? `voice.${kind.ext}` : (name ?? `file.${kind.ext}`),
          attachmentMime: kind.mime,
          attachmentSize: file.buffer.length,
          attachmentSeconds: voice ? Math.max(1, fields.seconds ?? 1) : null,
        },
        include: withReply,
      });
      return toDto(row, me.id);
    } catch (error) {
      await this.discard([key]);
      throw error;
    }
  }

  /** The file of a message this person can still see (`not_found` for anyone else), with what the answer needs to say about it. */
  async open(me: StaffPrincipal, id: string, range?: StorageRange) {
    const row = await this.prisma.chatMessage.findFirst({
      where: { AND: [{ id }, visibleTo(me.id), { attachmentKey: { not: null } }] },
      select: { attachmentKey: true, attachmentKind: true, attachmentName: true, attachmentMime: true, attachmentSize: true },
    });
    if (!row?.attachmentKey) return missing('file');
    try {
      const file = await this.disk.get(row.attachmentKey, range ? { range } : undefined);
      const mime = row.attachmentMime ?? 'application/octet-stream';
      // Only a picture or a voice note is shown by the browser itself; every other file is downloaded, never opened inside the portal.
      return { file, mime, name: row.attachmentName ?? 'file', size: row.attachmentSize ?? file.size, inline: row.attachmentKind === 'voice' || mime.startsWith('image/') };
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) return missing('file');
      throw error;
    }
  }

  /** A copy of a stored file under a new name, for a forwarded message (the two messages then live and die separately). */
  async copy(key: string): Promise<string> {
    const copy = `chat-${randomUUID()}.${key.split('.').pop() ?? 'bin'}`;
    await this.disk.copy(key, copy);
    return copy;
  }

  /** Deletes stored files after their messages are gone. Never fails the action: a file left behind is private and harmless. */
  async discard(keys: (string | null)[]) {
    const real = keys.filter((key): key is string => key !== null);
    if (real.length === 0) return;
    await this.disk.delete(real).catch((error: unknown) => {
      this.logger.warn(`Could not delete ${real.length} chat file(s): ${error instanceof Error ? error.message : String(error)}`);
    });
  }
}
