import type { PassengerKind, RoomType } from '@jebel/shared';

/** One row of a departure's price list, in santim (the room type is the row; a missing child or infant price means that kind is not offered). */
export interface PriceRow {
  roomType: RoomType | null;
  adultSantim: number;
  childSantim: number | null;
  infantSantim: number | null;
}

export interface PricedTraveler {
  id: string;
  name: string;
  kind: PassengerKind;
  roomType: RoomType | null;
}

export interface ListLine {
  travelerId: string;
  name: string;
  kind: PassengerKind;
  roomType: RoomType | null;
  /** Null when the list has no price for this traveler (no room chosen, or no price for a child or infant). */
  unitSantim: number | null;
}

export interface ListPrice {
  lines: ListLine[];
  /** The sum, only when every traveler has a price; otherwise null (the person writes the price). */
  totalSantim: number | null;
  complete: boolean;
}

/**
 * The price from the internal list for the travelers of a booking: each one pays the adult, child or infant price of the room they chose. A traveler
 * with no room chosen gets the only row when the list has just one; otherwise they have no price yet. Nothing is guessed: an incomplete list is
 * shown line by line and gives no total.
 */
export function listPrice(travelers: readonly PricedTraveler[], rows: readonly PriceRow[]): ListPrice {
  const lines = travelers.map((traveler): ListLine => {
    const row = traveler.roomType === null ? (rows.length === 1 ? rows[0] : undefined) : rows.find((candidate) => candidate.roomType === traveler.roomType);
    const unit = !row ? null : traveler.kind === 'adult' ? row.adultSantim : traveler.kind === 'child' ? row.childSantim : row.infantSantim;
    return { travelerId: traveler.id, name: traveler.name, kind: traveler.kind, roomType: traveler.roomType, unitSantim: unit };
  });
  const complete = lines.length > 0 && lines.every((line) => line.unitSantim !== null);
  return { lines, totalSantim: complete ? lines.reduce((sum, line) => sum + (line.unitSantim ?? 0), 0) : null, complete };
}
