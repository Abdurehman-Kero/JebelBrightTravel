import { Injectable } from '@nestjs/common';
import type { z } from 'zod';
import { bad } from '../../common/errors.js';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { chatPageSize, type chatSendSchema } from './chat.schemas.js';

/** Someone who has made a request in the last two minutes counts as online. */
export const ONLINE_SECONDS = 120;
const SNIPPET = 140;

type Row = Prisma.ChatMessageGetPayload<{ include: { replyTo: { select: { id: true; senderId: true; body: true } } } }>;
const withReply = { replyTo: { select: { id: true, senderId: true, body: true } } } satisfies Prisma.ChatMessageInclude;

const snippet = (text: string) => (text.length > SNIPPET ? `${text.slice(0, SNIPPET)}…` : text);

/**
 * The Staff Portal's Chat: private one-to-one messages between the people who work in the portal, the way Telegram does it. Everyone who is
 * active is on everyone else's list from the start (nobody adds anyone), the CEO included; a conversation is the messages between two people and
 * nobody else can read it. Messages are sent and read with single statements, so two browsers cannot disagree about what was seen.
 */
@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  private dto(row: Row, me: string) {
    return {
      id: row.id,
      mine: row.senderId === me,
      body: row.body,
      createdAt: row.createdAt,
      /** For my own messages: the other person opened the conversation (two ticks). */
      read: row.readAt !== null,
      replyTo: row.replyTo ? { id: row.replyTo.id, mine: row.replyTo.senderId === me, body: snippet(row.replyTo.body) } : null,
    };
  }

  /** The other active person, or `unknown_person`: nobody writes to themselves, to someone who left or to someone who does not exist. */
  private async peer(me: StaffPrincipal, peerId: string) {
    const person = peerId === me.id ? null : await this.prisma.staffUser.findFirst({ where: { id: peerId, active: true }, select: { id: true, name: true, role: true } });
    return person ?? bad('unknown_person', 'No such person to chat with');
  }

  /** Everyone else, newest conversation first, then A to Z: what is the last message, how many are unread, when were they last seen. */
  async people(me: StaffPrincipal) {
    const [users, lasts, unread, seen] = await Promise.all([
      this.prisma.staffUser.findMany({ where: { active: true, id: { not: me.id } }, select: { id: true, name: true, role: true, lastLoginAt: true } }),
      this.prisma.$queryRaw<{ peer: string; id: string; senderId: string; body: string; createdAt: Date; readAt: Date | null }[]>`
        SELECT DISTINCT ON (peer) peer, id, "senderId", body, "createdAt", "readAt" FROM (
          SELECT CASE WHEN "senderId" = ${me.id}::uuid THEN "recipientId" ELSE "senderId" END AS peer, id, "senderId", body, "createdAt", "readAt"
          FROM chat_messages WHERE "senderId" = ${me.id}::uuid OR "recipientId" = ${me.id}::uuid) m
        ORDER BY peer, "createdAt" DESC, id DESC`,
      this.prisma.chatMessage.groupBy({ by: ['senderId'], where: { recipientId: me.id, readAt: null }, _count: { _all: true } }),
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
        last: message ? { body: snippet(message.body), mine: message.senderId === me.id, createdAt: message.createdAt, read: message.readAt !== null } : null,
      };
    });
    return people.sort((a, b) => (b.last?.createdAt.getTime() ?? 0) - (a.last?.createdAt.getTime() ?? 0) || a.name.localeCompare(b.name));
  }

  /** The conversation with one person: the newest page, oldest first, or the page before `before`. */
  async messages(me: StaffPrincipal, peerId: string, before?: string) {
    const person = await this.peer(me, peerId);
    const pair: Prisma.ChatMessageWhereInput = { OR: [{ senderId: me.id, recipientId: peerId }, { senderId: peerId, recipientId: me.id }] };
    let where = pair;
    if (before) {
      const anchor = await this.prisma.chatMessage.findFirst({ where: { AND: [pair, { id: before }] }, select: { createdAt: true, id: true } });
      if (anchor) where = { AND: [pair, { OR: [{ createdAt: { lt: anchor.createdAt } }, { createdAt: anchor.createdAt, id: { lt: anchor.id } }] }] };
    }
    const rows = await this.prisma.chatMessage.findMany({ where, include: withReply, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: chatPageSize + 1 });
    return { person, hasMore: rows.length > chatPageSize, messages: rows.slice(0, chatPageSize).reverse().map((row) => this.dto(row, me.id)) };
  }

  async send(me: StaffPrincipal, peerId: string, input: z.output<typeof chatSendSchema>) {
    await this.peer(me, peerId);
    if (input.replyToId) {
      const original = await this.prisma.chatMessage.findFirst({
        where: { id: input.replyToId, OR: [{ senderId: me.id, recipientId: peerId }, { senderId: peerId, recipientId: me.id }] },
        select: { id: true },
      });
      if (!original) bad('unknown_reply', 'The message you answer is not in this conversation');
    }
    const row = await this.prisma.chatMessage.create({ data: { senderId: me.id, recipientId: peerId, body: input.body, replyToId: input.replyToId ?? null }, include: withReply });
    return this.dto(row, me.id);
  }

  /** Opening a conversation: what they sent me is now read (one conditional statement; their screen shows two ticks at its next look). */
  async markRead(me: StaffPrincipal, peerId: string) {
    await this.peer(me, peerId);
    const { count } = await this.prisma.chatMessage.updateMany({ where: { senderId: peerId, recipientId: me.id, readAt: null }, data: { readAt: new Date() } });
    return { read: count };
  }

  /** Only the number, for the badge on the sidebar and the bottom bar. */
  async unread(me: StaffPrincipal) {
    return { unread: await this.prisma.chatMessage.count({ where: { recipientId: me.id, readAt: null, sender: { active: true } } }) };
  }
}
