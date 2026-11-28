import { describe, expect, it } from 'vitest';
import { isInternationalPhone, normalizePhone, phoneSchema } from './phone.js';

describe('normalizePhone', () => {
  it('turns every way of typing an Ethiopian number into the international format', () => {
    for (const typed of ['0912289996', '0912 289 996', '+251 91 228 9996', '+251912289996', '251912289996', '912289996', '00251912289996', '(0912) 289-996', '0912.289.996']) {
      expect(normalizePhone(typed), typed).toBe('+251912289996');
    }
    expect(normalizePhone('0988770707')).toBe('+251988770707');
    expect(normalizePhone('011 612 3456')).toBe('+251116123456'); // an Addis Ababa landline
    expect(normalizePhone('0116 12 34 56')).toBe('+251116123456');
    expect(normalizePhone('011 612 345')).toBeNull(); // one digit short
  });

  it('keeps numbers from abroad (customers booking for family at home)', () => {
    expect(normalizePhone('+966 5 5123 4567')).toBe('+966551234567');
    expect(normalizePhone('0044 20 7946 0958')).toBe('+442079460958');
    expect(normalizePhone('+1 (415) 555-2671')).toBe('+14155552671');
  });

  it('refuses what cannot be a phone number', () => {
    for (const bad of ['', '   ', 'abc', '0912-289-99x', '12345', '+251 91 228 999', '+251 91 228 99966', '0000000000000000', 'call me']) {
      expect(normalizePhone(bad), bad).toBeNull();
    }
  });

  it('recognises the international format the database stores', () => {
    expect(isInternationalPhone('+251912289996')).toBe(true);
    expect(isInternationalPhone('0912289996')).toBe(false);
    expect(isInternationalPhone('+0912289996')).toBe(false);
  });

  it('parses with zod and explains the problem', () => {
    expect(phoneSchema.parse('0912289996')).toBe('+251912289996');
    const failure = phoneSchema.safeParse('nope');
    expect(failure.success).toBe(false);
    expect(failure.error?.issues[0]?.message).toBe('Enter a valid phone number');
  });
});
