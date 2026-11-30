import { buildReport, type ReportBooking, type ReportPayment } from './reports.calc.js';

const at = (iso: string) => new Date(iso);
const booking = (over: Partial<ReportBooking>): ReportBooking => ({ serviceKey: 'umrah', stage: 'new_request', totalSantim: null, requestReceivedAt: at('2026-11-10T08:00:00Z'), priceSentAt: null, lostReason: null, ...over });
const payment = (over: Partial<ReportPayment>): ReportPayment => ({ amountSantim: 10_000_000, method: 'bank_transfer', verifiedAt: at('2026-11-12T08:00:00Z'), ...over });

describe('buildReport', () => {
  it('is all zeros and no rates for an empty period', () => {
    const report = buildReport([], []);
    expect(report).toMatchObject({ requests: 0, won: 0, lost: 0, cancelled: 0, open: 0, conversionRate: null, avgMinutesToPrice: null, wonValueSantim: 0, byService: [], byMonth: [] });
    expect(report.revenue).toEqual({ totalSantim: 0, byMethod: { bank_transfer: 0, mobile_money: 0, cash: 0, online: 0 } });
  });

  it('counts requests by what became of them, and the conversion as won out of won + lost (waiting requests do not count against it)', () => {
    const report = buildReport(
      [
        booking({ stage: 'confirmed', totalSantim: 50_000_000 }),
        booking({ stage: 'completed', totalSantim: 30_000_000 }),
        booking({ stage: 'lost', lostReason: 'price_too_high' }),
        booking({ stage: 'lost', lostReason: 'price_too_high' }),
        booking({ stage: 'lost', lostReason: 'no_answer' }),
        booking({ stage: 'cancelled' }),
        booking({ stage: 'new_request' }),
        booking({ stage: 'price_sent' }),
        booking({ stage: 'pending_payment' }),
      ],
      [],
    );
    expect(report).toMatchObject({ requests: 9, won: 2, lost: 3, cancelled: 1, open: 3, wonValueSantim: 80_000_000 });
    expect(report.conversionRate).toBeCloseTo(2 / 5);
    expect(report.lostByReason).toEqual({ price_too_high: 2, no_answer: 1 });
  });

  it('averages the time from request to price over the requests that got a price', () => {
    const report = buildReport(
      [
        booking({ requestReceivedAt: at('2026-11-10T08:00:00Z'), priceSentAt: at('2026-11-10T08:30:00Z') }),
        booking({ requestReceivedAt: at('2026-11-10T09:00:00Z'), priceSentAt: at('2026-11-10T09:10:00Z') }),
        booking({ requestReceivedAt: at('2026-11-10T09:00:00Z'), priceSentAt: null }),
      ],
      [],
    );
    expect(report.avgMinutesToPrice).toBe(20);
  });

  it('sums verified money by method, and groups requests and money by service and by month', () => {
    const report = buildReport(
      [
        booking({ serviceKey: 'umrah', stage: 'confirmed', totalSantim: 50_000_000, requestReceivedAt: at('2026-10-30T10:00:00Z') }),
        booking({ serviceKey: 'umrah', stage: 'lost', lostReason: 'other', requestReceivedAt: at('2026-11-02T10:00:00Z') }),
        booking({ serviceKey: 'visa', stage: 'confirmed', totalSantim: 5_000_000, requestReceivedAt: at('2026-11-03T10:00:00Z') }),
      ],
      [payment({ amountSantim: 18_500_000, method: 'bank_transfer', verifiedAt: at('2026-10-31T10:00:00Z') }), payment({ amountSantim: 5_000_000, method: 'cash', verifiedAt: at('2026-11-05T10:00:00Z') })],
    );
    expect(report.revenue).toEqual({ totalSantim: 23_500_000, byMethod: { bank_transfer: 18_500_000, mobile_money: 0, cash: 5_000_000, online: 0 } });
    expect(report.byService).toEqual([
      { service: 'umrah', requests: 2, won: 1, lost: 1, wonValueSantim: 50_000_000 },
      { service: 'visa', requests: 1, won: 1, lost: 0, wonValueSantim: 5_000_000 },
    ]);
    expect(report.byMonth).toEqual([
      { month: '2026-10', requests: 1, won: 1, revenueSantim: 18_500_000 },
      { month: '2026-11', requests: 2, won: 1, revenueSantim: 5_000_000 },
    ]);
  });

  it('lists a month that has money but no request in the period', () => {
    expect(buildReport([], [payment({ verifiedAt: at('2026-12-01T10:00:00Z') })]).byMonth).toEqual([{ month: '2026-12', requests: 0, won: 0, revenueSantim: 10_000_000 }]);
  });
});
