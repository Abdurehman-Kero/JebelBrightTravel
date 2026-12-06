import { bad } from '../../common/errors.js';
import type { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';

const SNIPPET = 140;

const previewFields = { body: true, attachmentKind: true, attachmentName: true, attachmentMime: true } as const;
export const withReply = { replyTo: { select: { id: true, senderId: true, ...previewFields } } } satisfies Prisma.ChatMessageInclude;
/** What a message with a file is in a one-line preview (the quote of a reply, the pinned bar, the people list): a voice note, a picture or a file with its name. */
export type Preview = { body: string; attachment: { kind: 'voice' | 'image' | 'file'; name: string } | null };
export type Row = Prisma.ChatMessageGetPayload<{ include: typeof withReply }>;

export const snippet = (text: string) => (text.length > SNIPPET ? `${text.slice(0, SNIPPET)}…` : text);

type Previewable = { body: string; attachmentKind: string | null; attachmentName: string | null; attachmentMime: string | null };
/** The one-line view of a message: its text (shortened) and, when it carries a file, what kind. */
export function previewOf(row: Previewable): Preview {
  const kind = row.attachmentKind === 'voice' ? 'voice' : row.attachmentMime?.startsWith('image/') ? 'image' : 'file';
  return { body: snippet(row.body), attachment: row.attachmentKind ? { kind, name: row.attachmentName ?? '' } : null };
}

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
    /** A file or a voice note (the file itself is read with `GET messages/:id/file`, only by the two people). */
    attachment: row.attachmentKey
      ? { kind: row.attachmentKind === 'voice' ? 'voice' : 'file', name: row.attachmentName, mime: row.attachmentMime, size: row.attachmentSize, seconds: row.attachmentSeconds, image: row.attachmentMime?.startsWith('image/') === true }
      : null,
    replyTo: row.replyTo ? { id: row.replyTo.id, mine: row.replyTo.senderId === me, ...previewOf(row.replyTo) } : null,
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

/** The message an answer is for must be in this conversation and not deleted by the person answering: or `unknown_reply`. */
export async function assertReply(prisma: PrismaService, me: StaffPrincipal, peerId: string, replyToId: string) {
  const original = await prisma.chatMessage.findFirst({ where: { AND: [{ id: replyToId }, visibleBetween(me.id, peerId)] }, select: { id: true } });
  if (!original) bad('unknown_reply', 'The message you answer is not in this conversation');
}
