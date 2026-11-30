import { z } from 'zod';
import { documentTypes } from '@jebel/shared';

/** What a staff member says about a file they upload: what it is, and whose it is (a traveler of the booking). */
export const uploadFieldsSchema = z.object({
  type: z.enum(documentTypes),
  /** The id of the booking's traveler entry (not required for a receipt, a voucher or a file that belongs to the whole booking). */
  travelerId: z.preprocess((value) => (value === '' ? undefined : value), z.uuid().optional()),
});

/** A decision on a file: checked, refused (a reason is required) or put back to "to check". */
export const decisionSchema = z
  .object({ status: z.enum(['verified', 'rejected', 'received']), reason: z.string().trim().max(300).optional() })
  .refine((value) => value.status !== 'rejected' || (value.reason?.length ?? 0) >= 3, { message: 'Write why the file is refused', path: ['reason'] });

export const documentIdSchema = z.uuid();
export const referenceSchema = z.string().regex(/^JB-\d{2}-\d{6}$/, 'Not a booking reference');
