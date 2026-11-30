import type { PaymentStatus } from '@jebel/shared';

/**
 * The payment status of a booking from what has been verified: nothing verified = unpaid, the agreed total reached = paid, anything in
 * between = partly paid. A booking that is being or has been refunded keeps its refund status (the refund flow owns it).
 */
export function paymentStatusFor(current: PaymentStatus, totalSantim: number | null, verifiedSantim: number): PaymentStatus {
  if (current === 'refund_pending' || current === 'refunded') return current;
  if (verifiedSantim <= 0) return 'unpaid';
  if (totalSantim !== null && verifiedSantim >= totalSantim) return 'paid';
  return 'partly_paid';
}
