import { z } from 'zod';

const MAX_DAYS = 366 * 5;

/** The period of a report, as calendar days (both ends included). Without it: the last 90 days. */
export const reportQuerySchema = z
  .object({ from: z.iso.date().optional(), to: z.iso.date().optional() })
  .refine((value) => !value.from || !value.to || value.from <= value.to, { message: 'The period ends before it starts' })
  .refine((value) => !value.from || !value.to || (Date.parse(value.to) - Date.parse(value.from)) / 86_400_000 <= MAX_DAYS, { message: 'The period is longer than five years' });
