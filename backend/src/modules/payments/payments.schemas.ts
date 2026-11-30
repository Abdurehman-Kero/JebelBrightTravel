import { isBookingReference } from '@jebel/shared';
import { z } from 'zod';

export const paymentsQuerySchema = z.object({
  status: z.enum(['submitted', 'verified', 'rejected']).default('submitted'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

const optionalText = (max: number) => z.string().trim().max(max).transform((value) => (value === '' ? null : value)).nullable().optional();

/** A payment someone records (a cash receipt, a transfer a customer told us about). It waits for someone else to verify it. */
export const paymentRecordSchema = z.object({
  reference: z.string().trim().toUpperCase().refine(isBookingReference, 'Not a booking reference'),
  /** In birr, at most two decimals (santim). */
  amountBirr: z.number().positive().max(100_000_000).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'At most two decimals'),
  method: z.enum(['bank_transfer', 'mobile_money', 'cash', 'online']),
  channel: optionalText(40),
  payerName: optionalText(120),
  transactionRef: optionalText(80),
});

export const paymentRejectSchema = z.object({ reason: z.string().trim().min(3).max(300) });
export const paymentIdSchema = z.uuid();
