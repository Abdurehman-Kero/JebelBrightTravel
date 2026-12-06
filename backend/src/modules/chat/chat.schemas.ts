import { z } from 'zod';

/** The longest message (the database checks the same number). */
export const chatMaxLength = 2000;
/** How many messages one request returns; older ones come with `before`. */
export const chatPageSize = 100;

export const chatIdSchema = z.uuid();
export const chatSendSchema = z.object({
  body: z.string().trim().min(1).max(chatMaxLength),
  /** The message this one answers; it must belong to the same conversation. */
  replyToId: z.uuid().optional(),
});
/** `before` is the id of the oldest message the screen already has. */
export const chatHistorySchema = z.object({ before: z.uuid().optional() });
