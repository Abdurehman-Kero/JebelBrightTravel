/** Stages in which a request has become a real booking: the customer accepted and paid (at least the deposit). */
export const WON_STAGES = ['confirmed', 'in_progress', 'ready_to_travel', 'traveling', 'completed'] as const;
/** Stages in which a request is still waiting for the customer. */
export const OPEN_STAGES = ['new_request', 'price_sent', 'pending_payment'] as const;

export interface ReportBooking {
  serviceKey: string;
  stage: string;
  totalSantim: number | null;
  requestReceivedAt: Date;
  priceSentAt: Date | null;
  lostReason: string | null;
}
export interface ReportPayment {
  amountSantim: number;
  method: string;
  verifiedAt: Date;
}

const monthOf = (date: Date) => date.toISOString().slice(0, 7);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/**
 * The numbers of the Reports area for one period, from the bookings that were REQUESTED in it and the payments VERIFIED in it:
 * requests, how many became bookings or were lost (and why), the conversion rate (won out of won + lost, so requests still waiting do not
 * count against it), the average time to send a price, the value of the won bookings, the money verified (by method) and the same by
 * service and by month. Money is whole santim.
 */
export function buildReport(bookings: readonly ReportBooking[], payments: readonly ReportPayment[]) {
  const isWon = (booking: ReportBooking) => (WON_STAGES as readonly string[]).includes(booking.stage);
  const won = bookings.filter(isWon);
  const lost = bookings.filter((booking) => booking.stage === 'lost');
  const cancelled = bookings.filter((booking) => booking.stage === 'cancelled');
  const open = bookings.filter((booking) => (OPEN_STAGES as readonly string[]).includes(booking.stage));
  const decided = won.length + lost.length;
  const priced = bookings.filter((booking) => booking.priceSentAt !== null);

  const lostByReason: Record<string, number> = {};
  for (const booking of lost) lostByReason[booking.lostReason ?? 'other'] = (lostByReason[booking.lostReason ?? 'other'] ?? 0) + 1;

  const services = [...new Set(bookings.map((booking) => booking.serviceKey))].sort();
  const months = [...new Set([...bookings.map((booking) => monthOf(booking.requestReceivedAt)), ...payments.map((payment) => monthOf(payment.verifiedAt))])].sort();

  return {
    requests: bookings.length,
    won: won.length,
    lost: lost.length,
    cancelled: cancelled.length,
    open: open.length,
    conversionRate: decided === 0 ? null : won.length / decided,
    lostByReason,
    avgMinutesToPrice: priced.length === 0 ? null : Math.round(sum(priced.map((booking) => (booking.priceSentAt!.getTime() - booking.requestReceivedAt.getTime()) / 60_000)) / priced.length),
    wonValueSantim: sum(won.map((booking) => booking.totalSantim ?? 0)),
    revenue: {
      totalSantim: sum(payments.map((payment) => payment.amountSantim)),
      byMethod: Object.fromEntries(['bank_transfer', 'mobile_money', 'cash', 'online'].map((method) => [method, sum(payments.filter((payment) => payment.method === method).map((payment) => payment.amountSantim))])) as Record<string, number>,
    },
    byService: services.map((service) => {
      const rows = bookings.filter((booking) => booking.serviceKey === service);
      return { service, requests: rows.length, won: rows.filter(isWon).length, lost: rows.filter((booking) => booking.stage === 'lost').length, wonValueSantim: sum(rows.filter(isWon).map((booking) => booking.totalSantim ?? 0)) };
    }),
    byMonth: months.map((month) => ({
      month,
      requests: bookings.filter((booking) => monthOf(booking.requestReceivedAt) === month).length,
      won: bookings.filter((booking) => monthOf(booking.requestReceivedAt) === month && isWon(booking)).length,
      revenueSantim: sum(payments.filter((payment) => monthOf(payment.verifiedAt) === month).map((payment) => payment.amountSantim)),
    })),
  };
}
