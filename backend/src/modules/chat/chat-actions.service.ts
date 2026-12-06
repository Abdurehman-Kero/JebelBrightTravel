import { Injectable } from '@nestjs/common';
import { bad, missing } from '../../common/errors.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { StorageFileNotFoundError } from '@nestjs/storage';
import { ChatFilesService } from './chat-files.service.js';
import { between, findPeer, toDto, visibleTo, withReply } from './chat.shared.js';

/**
 * What Telegram lets you do with a message, for the Staff Portal's Chat: edit what you wrote (it then says "edited"), delete it for yourself or,
 * for your own, for both of you, clear a whole conversation (also for both, if you choose), pin one message to the top, and forward one to someone
 * else. Every action works on one statement or one short transaction, and only on messages the person can still see.
 */
@Injectable()
export class ChatActionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly files: ChatFilesService,
  ) {}

  /** A message the person can still see (not deleted "for me" on their side), or `not_found`. */
  private async visible(me: StaffPrincipal, id: string) {
    const row = await this.prisma.chatMessage.findFirst({ where: { AND: [{ id }, visibleTo(me.id)] }, include: { ...withReply, sender: { select: { name: true } } } });
    return row ?? missing('message');
  }

  /** Changes the text of a message I wrote. The other person's screen shows it with "edited" at its next look. */
  async edit(me: StaffPrincipal, id: string, body: string) {
    const row = await this.visible(me, id);
    if (row.senderId !== me.id) bad('not_yours', 'Only the person who wrote a message can edit it');
    if (row.attachmentKind === 'voice') bad('not_editable', 'A voice message cannot be edited');
    if (row.body === body) return toDto(row, me.id);
    const saved = await this.prisma.chatMessage.update({ where: { id }, data: { body, editedAt: new Date() }, include: withReply });
    return toDto(saved, me.id);
  }

  /**
   * `me`: the message disappears from my side only (the other person still has it; once both have deleted it, it is really deleted).
   * `everyone`: it disappears for both, and only the person who wrote it can do that.
   */
  async remove(me: StaffPrincipal, id: string, scope: 'me' | 'everyone') {
    const row = await this.visible(me, id);
    if (scope === 'everyone') {
      if (row.senderId !== me.id) bad('not_yours', 'Only the person who wrote a message can delete it for everyone');
      await this.prisma.chatMessage.delete({ where: { id } });
      await this.files.discard([row.attachmentKey]);
      return { deleted: true };
    }
    const mine = row.senderId === me.id;
    const otherHidden = mine ? row.hiddenByRecipient : row.hiddenBySender;
    if (otherHidden) {
      await this.prisma.chatMessage.delete({ where: { id } });
      await this.files.discard([row.attachmentKey]);
    } else await this.prisma.chatMessage.update({ where: { id }, data: mine ? { hiddenBySender: true } : { hiddenByRecipient: true } });
    return { deleted: true };
  }

  /** Empties the conversation with one person on my side; with `alsoThem` on theirs too (nothing is left of it). */
  async clear(me: StaffPrincipal, peerId: string, alsoThem: boolean) {
    await findPeer(this.prisma, me, peerId);
    const pair = between(me.id, peerId);
    if (alsoThem) {
      const keys = await this.prisma.chatMessage.findMany({ where: { AND: [pair, { attachmentKey: { not: null } }] }, select: { attachmentKey: true } });
      const { count } = await this.prisma.chatMessage.deleteMany({ where: pair });
      await this.files.discard(keys.map((row) => row.attachmentKey));
      return { cleared: count };
    }
    // The files of what the other side had already deleted go with it (nobody can open them any more).
    const unreachable = await this.prisma.chatMessage.findMany({
      where: { AND: [pair, { attachmentKey: { not: null } }, { OR: [{ senderId: me.id, hiddenByRecipient: true }, { recipientId: me.id, hiddenBySender: true }] }] },
      select: { attachmentKey: true },
    });
    const [sent, received] = await this.prisma.$transaction([
      this.prisma.chatMessage.updateMany({ where: { senderId: me.id, recipientId: peerId, hiddenBySender: false }, data: { hiddenBySender: true } }),
      this.prisma.chatMessage.updateMany({ where: { senderId: peerId, recipientId: me.id, hiddenByRecipient: false }, data: { hiddenByRecipient: true } }),
      // what both sides have hidden is of no use to anyone
      this.prisma.chatMessage.deleteMany({ where: { AND: [pair, { hiddenBySender: true, hiddenByRecipient: true }] } }),
    ]);
    await this.files.discard(unreachable.map((row) => row.attachmentKey));
    return { cleared: sent.count + received.count };
  }

  /** Pins a message to the top of the conversation for both people (the one pinned before is unpinned). */
  async pin(me: StaffPrincipal, id: string) {
    const row = await this.visible(me, id);
    const peer = row.senderId === me.id ? row.recipientId : row.senderId;
    await this.prisma.$transaction([
      this.prisma.chatMessage.updateMany({ where: { AND: [between(me.id, peer), { pinnedAt: { not: null } }] }, data: { pinnedAt: null } }),
      this.prisma.chatMessage.update({ where: { id }, data: { pinnedAt: new Date() } }),
    ]);
    return { pinned: true };
  }

  /** Takes the pin off whatever is pinned in the conversation the message belongs to. */
  async unpin(me: StaffPrincipal, id: string) {
    const row = await this.visible(me, id);
    const peer = row.senderId === me.id ? row.recipientId : row.senderId;
    await this.prisma.chatMessage.updateMany({ where: { AND: [between(me.id, peer), { pinnedAt: { not: null } }] }, data: { pinnedAt: null } });
    return { pinned: false };
  }

  /** Sends a copy of a message I can see to someone else, marked with the name of the person who first wrote it. */
  async forward(me: StaffPrincipal, peerId: string, messageId: string) {
    await findPeer(this.prisma, me, peerId);
    const source = await this.visible(me, messageId);
    // A file is copied, so the forwarded message and the first one can be deleted separately.
    const copy = source.attachmentKey ? await this.files.copy(source.attachmentKey).catch((error: unknown) => (error instanceof StorageFileNotFoundError ? missing('file') : Promise.reject(error))) : null;
    const attachment = copy
      ? { attachmentKey: copy, attachmentKind: source.attachmentKind, attachmentName: source.attachmentName, attachmentMime: source.attachmentMime, attachmentSize: source.attachmentSize, attachmentSeconds: source.attachmentSeconds }
      : {};
    try {
      const row = await this.prisma.chatMessage.create({
        data: { senderId: me.id, recipientId: peerId, body: source.body, forwardedFrom: source.forwardedFrom ?? source.sender.name, ...attachment },
        include: withReply,
      });
      return toDto(row, me.id);
    } catch (error) {
      await this.files.discard([copy]);
      throw error;
    }
  }
}
