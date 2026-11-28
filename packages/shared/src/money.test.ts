import { describe, expect, it } from 'vitest';
import { balanceSantim, birrToSantim, formatBirr, santimFromBigInt, santimToBigInt, santimToBirr } from './money.js';
import { santimSchema } from './schemas.js';

describe('money', () => {
  it('converts between birr and whole santim without float drift', () => {
    expect(birrToSantim(185000)).toBe(18_500_000);
    expect(birrToSantim(18.5)).toBe(1850);
    expect(birrToSantim(0.1 + 0.2)).toBe(30); // 0.30000000000000004 birr is 30 santim
    expect(santimToBirr(1850)).toBe(18.5);
    expect(() => birrToSantim(Number.NaN)).toThrow(RangeError);
  });

  it('formats birr with a comma and 0-9 digits, adding santim only when there are some', () => {
    expect(formatBirr(18_500_000)).toBe('185,000 ETB');
    expect(formatBirr(1850)).toBe('18.50 ETB');
    expect(formatBirr(5)).toBe('0.05 ETB');
    expect(formatBirr(0)).toBe('0 ETB');
    expect(formatBirr(100_000_000_00)).toBe('100,000,000 ETB');
    expect(formatBirr(-250_000)).toBe('-2,500 ETB');
  });

  it('moves amounts to and from the database BigInt safely', () => {
    expect(santimFromBigInt(55_500_000n)).toBe(55_500_000);
    expect(santimToBigInt(55_500_000)).toBe(55_500_000n);
    expect(() => santimFromBigInt(2n ** 60n)).toThrow(RangeError);
    expect(() => santimToBigInt(12.5)).toThrow(RangeError);
  });

  it('works out what is left to pay and never goes below zero', () => {
    expect(balanceSantim(55_500_000, 18_500_000)).toBe(37_000_000);
    expect(balanceSantim(55_500_000, 60_000_000)).toBe(0);
    expect(balanceSantim(null, 0)).toBe(0);
  });

  it('validates santim in zod', () => {
    expect(santimSchema.safeParse(1850).success).toBe(true);
    expect(santimSchema.safeParse(-1).success).toBe(false);
    expect(santimSchema.safeParse(18.5).success).toBe(false);
  });
});
