import { addisDate, startOfAddisDay } from './addis-day.js';

describe("the agency's day (Addis Ababa, UTC+3)", () => {
  it('turns over at 21:00 UTC', () => {
    expect(addisDate(new Date('2026-12-04T20:59:59Z'))).toBe('2026-12-04');
    expect(addisDate(new Date('2026-12-04T21:00:00Z'))).toBe('2026-12-05');
  });

  it('begins at midnight there', () => {
    expect(startOfAddisDay(new Date('2026-12-05T10:30:00Z')).toISOString()).toBe('2026-12-04T21:00:00.000Z');
    expect(startOfAddisDay(new Date('2026-12-04T21:00:00Z')).toISOString()).toBe('2026-12-04T21:00:00.000Z');
  });
});
