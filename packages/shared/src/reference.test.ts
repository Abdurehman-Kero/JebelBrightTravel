import { describe, expect, it } from 'vitest';
import { bookingReferenceSchema, createBookingReference, isBookingReference, normalizeBookingReference } from './reference.js';

describe('booking references', () => {
  it('builds JB-YY-NNNNNN from the year and six digits, keeping leading zeros', () => {
    expect(createBookingReference(new Date('2026-11-25T10:00:00Z'), () => 483920)).toBe('JB-26-483920');
    expect(createBookingReference(new Date('2027-01-02T00:00:00Z'), () => 42)).toBe('JB-27-000042');
    expect(createBookingReference(new Date('2100-06-01T00:00:00Z'), () => 7)).toBe('JB-00-000007');
  });

  it('makes valid, different references with the secure generator', () => {
    const references = new Set(Array.from({ length: 200 }, () => createBookingReference()));
    for (const reference of references) expect(isBookingReference(reference), reference).toBe(true);
    expect(references.size).toBeGreaterThan(190); // a clash among 200 draws from a million is very unlikely
  });

  it('draws the six digits from the whole range 000000 to 999999', () => {
    let asked = 0;
    createBookingReference(new Date(), (max) => {
      asked = max;
      return 0;
    });
    expect(asked).toBe(1_000_000);
  });

  it('accepts what a customer types and normalizes it', () => {
    for (const typed of ['JB-26-483920', 'jb-26-483920', ' jb 26 483920 ', 'JB26483920', 'JB_26_483920', 'jb.26.483920.']) {
      expect(normalizeBookingReference(typed), typed).toBe('JB-26-483920');
    }
  });

  it('rejects things that are not references', () => {
    for (const bad of ['', 'JB-26-48392', 'JB-26-4839201', 'AB-26-483920', '26-483920', 'JB-2026-483920', 'JB-26-48392a']) {
      expect(normalizeBookingReference(bad), bad).toBeNull();
      expect(isBookingReference(bad)).toBe(false);
    }
  });

  it('parses with zod', () => {
    expect(bookingReferenceSchema.parse('jb 26 483920')).toBe('JB-26-483920');
    expect(bookingReferenceSchema.safeParse('nope').success).toBe(false);
  });
});
