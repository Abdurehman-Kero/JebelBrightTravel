import { Injectable } from '@nestjs/common';
import type { z } from 'zod';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { chatPageSize, type chatSendSchema } from './chat.schemas.js';
import { assertReply, between, findPeer, previewOf, toDto, visibleBetween, withReply } from './chat.shared.js';

/** Someone who has made a request in the last two minutes counts as online. */
export const ONLINE_SECONDS = 120;

/**
 * The Staff Portal's Chat: private one-to-one messages between the people who work in the portal, the way Telegram does it. Everyone who is
 * active is on everyone else's list from the start (nobody adds anyone), the CEO included; a conversation is the messages between two people and
 * nobody else can read it. Messages are sent and read with single statements, so two browsers cannot disagree about what was seen. Editing,
 * deleting, clearing, pinning and forwarding are in `ChatActionsService`.
 */
@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  /** Everyone else, newest conversation first, then A to Z: what is the last message, how many are unread, when were they last seen. */
  async people(me: StaffPrincipal) {
    const [users, lasts, unread, seen] = await Promise.all([
      this.prisma.staffUser.findMany({ where: { active: true, id: { not: me.id } }, select: { id: true, name: true, role: true, lastLoginAt: true } }),
      this.prisma.$queryRaw<{ peer: string; id: string; senderId: string; body: string; attachmentKind: string | null; attachmentName: string | null; attachmentMime: string | null; createdAt: Date; readAt: Date | null }[]>`
        SELECT DISTINCT ON (peer) peer, id, "senderId", body, "attachmentKind", "attachmentName", "attachmentMime", "createdAt", "readAt" FROM (
          SELECT CASE WHEN "senderId" = ${me.id}::uuid THEN "recipientId" ELSE "senderId" END AS peer, id, "senderId", body, "attachmentKind", "attachmentName", "attachmentMime", "createdAt", "readAt"
          FROM chat_messages
          WHERE ("senderId" = ${me.id}::uuid AND NOT "hiddenBySender") OR ("recipientId" = ${me.id}::uuid AND NOT "hiddenByRecipient")) m
        ORDER BY peer, "createdAt" DESC, id DESC`,
      this.prisma.chatMessage.groupBy({ by: ['senderId'], where: { recipientId: me.id, readAt: null, hiddenByRecipient: false }, _count: { _all: true } }),
      this.prisma.staffActivityDay.groupBy({ by: ['staffUserId'], _max: { lastSeenAt: true } }),
    ]);
    const last = new Map(lasts.map((row) => [row.peer, row]));
    const unreadBy = new Map(unread.map((row) => [row.senderId, row._count._all]));
    const seenBy = new Map(seen.map((row) => [row.staffUserId, row._max.lastSeenAt]));
    const people = users.map((user) => {
      const message = last.get(user.id);
      const lastSeenAt = seenBy.get(user.id) ?? user.lastLoginAt ?? null;
      return {
        id: user.id,
        name: user.name,
        role: user.role,
        online: lastSeenAt !== null && Date.now() - lastSeenAt.getTime() <= ONLINE_SECONDS * 1000,
        lastSeenAt,
        unread: unreadBy.get(user.id) ?? 0,
        last: message ? { ...previewOf(message), mine: message.senderId === me.id, createdAt: message.createdAt, read: message.readAt !== null } : null,
      };
    });
    return people.sort((a, b) => (b.last?.createdAt.getTime() ?? 0) - (a.last?.createdAt.getTime() ?? 0) || a.name.localeCompare(b.name));
  }

  /** The conversation with one person: the newest page, oldest first, or the page before `before`; and the message pinned at the top, if any. */
  async messages(me: StaffPrincipal, peerId: string, before?: string) {
    const person = await findPeer(this.prisma, me, peerId);
    const visible = visibleBetween(me.id, peerId);
    let where = visible;
    if (before) {
      const anchor = await this.prisma.chatMessage.findFirst({ where: { AND: [between(me.id, peerId), { id: before }] }, select: { createdAt: true, id: true } });
      if (anchor) where = { AND: [visible, { OR: [{ createdAt: { lt: anchor.createdAt } }, { createdAt: anchor.createdAt, id: { lt: anchor.id } }] }] };
    }
    const [rows, pinned] = await Promise.all([
      this.prisma.chatMessage.findMany({ where, include: withReply, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: chatPageSize + 1 }),
      this.prisma.chatMessage.findFirst({ where: { AND: [visible, { pinnedAt: { not: null } }] }, orderBy: { pinnedAt: 'desc' }, select: { id: true, senderId: true, body: true, attachmentKind: true, attachmentName: true, attachmentMime: true } }),
    ]);
    return {
      person,
      hasMore: rows.length > chatPageSize,
      pinned: pinned ? { id: pinned.id, mine: pinned.senderId === me.id, ...previewOf(pinned) } : null,
      messages: rows.slice(0, chatPageSize).reverse().map((row) => toDto(row, me.id)),
    };
  }

  async send(me: StaffPrincipal, peerId: string, input: z.output<typeof chatSendSchema>) {
    await findPeer(this.prisma, me, peerId);
    if (input.replyToId) await assertReply(this.prisma, me, peerId, input.replyToId);
    const row = await this.prisma.chatMessage.create({ data: { senderId: me.id, recipientId: peerId, body: input.body, replyToId: input.replyToId ?? null }, include: withReply });
    return toDto(row, me.id);
  }

  /** Opening a conversation: what they sent me is now read (one conditional statement; their screen shows two ticks at its next look). */
  async markRead(me: StaffPrincipal, peerId: string) {
    await findPeer(this.prisma, me, peerId);
    const { count } = await this.prisma.chatMessage.updateMany({ where: { senderId: peerId, recipientId: me.id, readAt: null }, data: { readAt: new Date() } });
    return { read: count };
  }

  /** Only the number, for the badge on the sidebar and the bottom bar. */
  async unread(me: StaffPrincipal) {
    return { unread: await this.prisma.chatMessage.count({ where: { recipientId: me.id, readAt: null, hiddenByRecipient: false, sender: { active: true } } }) };
  }
}
