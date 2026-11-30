import { describe, expect, it } from 'vitest';
import { listPrice, type PriceRow, type PricedTraveler } from './bookings.pricing.js';

const rows: PriceRow[] = [
  { roomType: 'quad', adultSantim: 18_500_000, childSantim: 15_000_000, infantSantim: 3_000_000 },
  { roomType: 'double', adultSantim: 23_500_000, childSantim: 15_000_000, infantSantim: null },
];
const person = (id: string, kind: PricedTraveler['kind'], roomType: PricedTraveler['roomType']): PricedTraveler => ({ id, name: id.toUpperCase(), kind, roomType });

describe('the price from the list', () => {
  it('adds each traveler at the adult, child or infant price of their room', () => {
    const price = listPrice([person('a', 'adult', 'quad'), person('b', 'adult', 'quad'), person('c', 'child', 'quad'), person('d', 'infant', 'quad')], rows);
    expect(price.complete).toBe(true);
    expect(price.totalSantim).toBe(18_500_000 * 2 + 15_000_000 + 3_000_000);
    expect(price.lines.map((line) => line.unitSantim)).toEqual([18_500_000, 18_500_000, 15_000_000, 3_000_000]);
  });

  it('prices each traveler by their own room', () => {
    expect(listPrice([person('a', 'adult', 'quad'), person('b', 'adult', 'double')], rows).totalSantim).toBe(18_500_000 + 23_500_000);
  });

  it('gives no total while any traveler has no price, and says which one', () => {
    const noRoom = listPrice([person('a', 'adult', 'quad'), person('b', 'adult', null)], rows);
    expect(noRoom).toMatchObject({ complete: false, totalSantim: null });
    expect(noRoom.lines.map((line) => line.unitSantim)).toEqual([18_500_000, null]);
    expect(listPrice([person('a', 'infant', 'double')], rows).complete).toBe(false); // no infant price in that room
    expect(listPrice([person('a', 'adult', 'triple')], rows).complete).toBe(false); // the list has no triple room
  });

  it('uses the only row for a traveler with no room, and gives nothing for nobody or an empty list', () => {
    expect(listPrice([person('a', 'adult', null)], [rows[0]!]).totalSantim).toBe(18_500_000);
    expect(listPrice([], rows)).toEqual({ lines: [], totalSantim: null, complete: false });
    expect(listPrice([person('a', 'adult', 'quad')], []).complete).toBe(false);
  });
});
