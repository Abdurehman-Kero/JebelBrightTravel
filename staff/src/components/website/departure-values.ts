import { packageIncludes, type DepartureItem, type PackageInclude } from "./types";

/** The departure form's fields, as the person typed them (numbers are text until they are checked). */
export type DepartureValues = { levelId: string; date: string; returnDate: string; capacity: string; seatsSold: string; hotelDistanceM: string; includes: PackageInclude[]; shown: boolean };

export const blankDeparture = (levelId: string): DepartureValues => ({ levelId, date: "", returnDate: "", capacity: "", seatsSold: "0", hotelDistanceM: "", includes: [...packageIncludes], shown: true });

export const departureValues = (item: DepartureItem): DepartureValues => ({
  levelId: item.levelId,
  date: item.date,
  returnDate: item.returnDate ?? "",
  capacity: String(item.capacity),
  seatsSold: String(item.seatsSold),
  hotelDistanceM: item.hotelDistanceM === null ? "" : String(item.hotelDistanceM),
  includes: item.includes,
  shown: item.shown,
});

/** A whole number from a text box, or null when it is empty or not a whole number. */
export const whole = (text: string): number | null => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : null);

/** The names of the error texts (`website.errors.<name>`) each field gets; a field that is fine is left out. The API checks all of this again. */
export type DepartureProblems = Partial<Record<"level" | "date" | "returnDate" | "capacity" | "seatsSold" | "hotel", "level" | "date" | "invalid_dates" | "capacity" | "invalid" | "seats_over_capacity">>;

export function checkDeparture(values: DepartureValues): DepartureProblems {
  const capacity = whole(values.capacity);
  const sold = whole(values.seatsSold);
  const hotel = values.hotelDistanceM.trim() === "" ? 0 : whole(values.hotelDistanceM);
  const problems: DepartureProblems = {
    level: values.levelId ? undefined : "level",
    date: values.date ? undefined : "date",
    returnDate: values.returnDate && values.date && values.returnDate < values.date ? "invalid_dates" : undefined,
    capacity: capacity === null || capacity > 1000 ? "capacity" : undefined,
    seatsSold: sold === null || sold > 1000 ? "invalid" : capacity !== null && sold > capacity ? "seats_over_capacity" : undefined,
    hotel: hotel === null || hotel > 50_000 ? "invalid" : undefined,
  };
  return Object.fromEntries(Object.entries(problems).filter(([, problem]) => problem !== undefined)) as DepartureProblems;
}

/** What to send. The days and the seats left are worked out by the API from the dates and the seats. */
export const departureBody = (values: DepartureValues) => ({
  levelId: values.levelId,
  date: values.date,
  returnDate: values.returnDate || null,
  capacity: Number(values.capacity),
  seatsSold: Number(values.seatsSold),
  hotelDistanceM: values.hotelDistanceM.trim() === "" ? null : Number(values.hotelDistanceM),
  includes: values.includes,
  shown: values.shown,
});
