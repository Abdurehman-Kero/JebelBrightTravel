import { z } from 'zod';
import { MAX_VOICE_SECONDS } from './chat-files.js';

/** The longest message (the database checks the same number). */
export const chatMaxLength = 2000;
/** How many messages one request returns; older ones come with `before`. */
export const chatPageSize = 100;

export const chatIdSchema = z.uuid();
const chatBody = z.string().trim().min(1).max(chatMaxLength);
export const chatSendSchema = z.object({
  body: chatBody,
  /** The message this one answers; it must belong to the same conversation. */
  replyToId: z.uuid().optional(),
});
/** `before` is the id of the oldest message the screen already has. */
export const chatHistorySchema = z.object({ before: z.uuid().optional() });
/** Editing: the new text. */
export const chatEditSchema = z.object({ body: chatBody });
/** Deleting one message: `me` hides it on my side, `everyone` removes it for both (only for what I wrote). */
export const chatDeleteSchema = z.object({ for: z.enum(['me', 'everyone']).default('me') });
/** Clearing a conversation: `alsoThem=true` removes it on the other side too. */
export const chatClearSchema = z.object({ alsoThem: z.enum(['true', 'false']).default('false').transform((value) => value === 'true') });
/** Forwarding: the message to copy into this conversation. */
export const chatForwardSchema = z.object({ messageId: z.uuid() });
/** A file or a voice note sent as multipart (every field arrives as text): the file, what it is, a caption for a file, how long a voice note is. */
export const chatAttachFieldsSchema = z.object({
  kind: z.enum(['file', 'voice']).default('file'),
  body: z.string().trim().max(chatMaxLength).optional(),
  replyToId: z.uuid().optional(),
  seconds: z.coerce.number().int().min(0).max(MAX_VOICE_SECONDS).optional(),
});
/** `?download=1` makes a picture or a voice note a download too. */
export const chatFileQuerySchema = z.object({ download: z.enum(['1', 'true']).optional().transform((value) => value !== undefined) });
