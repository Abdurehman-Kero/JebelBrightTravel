import { bad } from '../../common/errors.js';
import type { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';

const SNIPPET = 140;

export const withReply = { replyTo: { select: { id: true, senderId: true, body: true } } } satisfies Prisma.ChatMessageInclude;
export type Row = Prisma.ChatMessageGetPayload<{ include: typeof withReply }>;

export const snippet = (text: string) => (text.length > SNIPPET ? `${text.slice(0, SNIPPET)}…` : text);

/** What one message looks like to the person asking (`mine`, the quote of what it answers, edited, forwarded, pinned). */
export function toDto(row: Row, me: string) {
  return {
    id: row.id,
    mine: row.senderId === me,
    body: row.body,
    createdAt: row.createdAt,
    /** For my own messages: the other person opened the conversation (two ticks). */
    read: row.readAt !== null,
    edited: row.editedAt !== null,
    pinned: row.pinnedAt !== null,
    forwardedFrom: row.forwardedFrom,
    replyTo: row.replyTo ? { id: row.replyTo.id, mine: row.replyTo.senderId === me, body: snippet(row.replyTo.body) } : null,
  };
}

/** Every message between the two people, whoever hid it. */
export const between = (me: string, peer: string): Prisma.ChatMessageWhereInput => ({ OR: [{ senderId: me, recipientId: peer }, { senderId: peer, recipientId: me }] });

/** The messages between the two people that this person has not deleted "for me". */
export const visibleBetween = (me: string, peer: string): Prisma.ChatMessageWhereInput => ({
  OR: [
    { senderId: me, recipientId: peer, hiddenBySender: false },
    { senderId: peer, recipientId: me, hiddenByRecipient: false },
  ],
});

/** Any message this person can still see, in any conversation (for editing, deleting, pinning and forwarding by id). */
export const visibleTo = (me: string): Prisma.ChatMessageWhereInput => ({
  OR: [
    { senderId: me, hiddenBySender: false },
    { recipientId: me, hiddenByRecipient: false },
  ],
});

/** The other active person, or `unknown_person`: nobody writes to themselves, to someone who left or to someone who does not exist. */
export async function findPeer(prisma: PrismaService, me: StaffPrincipal, peerId: string) {
  const person = peerId === me.id ? null : await prisma.staffUser.findFirst({ where: { id: peerId, active: true }, select: { id: true, name: true, role: true } });
  return person ?? bad('unknown_person', 'No such person to chat with');
}
