import { paymentStatusFor } from './payment-status.js';

describe('paymentStatusFor', () => {
  it('is unpaid with nothing verified, partly paid in between, paid at the total or above', () => {
    expect(paymentStatusFor('unpaid', 55_500_000, 0)).toBe('unpaid');
    expect(paymentStatusFor('unpaid', 55_500_000, 18_500_000)).toBe('partly_paid');
    expect(paymentStatusFor('partly_paid', 55_500_000, 55_500_000)).toBe('paid');
    expect(paymentStatusFor('partly_paid', 55_500_000, 56_000_000)).toBe('paid');
  });

  it('is partly paid when money is verified before a total is agreed', () => {
    expect(paymentStatusFor('unpaid', null, 1_000_000)).toBe('partly_paid');
    expect(paymentStatusFor('unpaid', null, 0)).toBe('unpaid');
  });

  it('never overwrites a refund in progress or done', () => {
    expect(paymentStatusFor('refund_pending', 55_500_000, 55_500_000)).toBe('refund_pending');
    expect(paymentStatusFor('refunded', 55_500_000, 0)).toBe('refunded');
  });
});
