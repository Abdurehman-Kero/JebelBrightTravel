import { describe, expect, it } from "vitest";
import { blankDeparture, checkDeparture, departureBody, departureValues, whole, type DepartureValues } from "./departure-values";
import { placesFromText } from "./places";
import type { DepartureItem } from "./types";

const good: DepartureValues = { ...blankDeparture("level-1"), date: "2027-01-12", returnDate: "2027-01-26", capacity: "40", seatsSold: "10", hotelDistanceM: "600" };

describe("whole numbers from a text box", () => {
  it("accepts digits only, with spaces around them", () => {
    expect(whole("40")).toBe(40);
    expect(whole(" 7 ")).toBe(7);
    expect(whole("0")).toBe(0);
  });
  it("refuses empty text, decimals, signs and words", () => {
    for (const text of ["", " ", "1.5", "-3", "+3", "ten", "1e3", "٣"]) expect(whole(text), text).toBeNull();
  });
});

describe("the departure form's checks", () => {
  it("lets a complete departure through", () => {
    expect(checkDeparture(good)).toEqual({});
  });

  it("asks for a level, a date and the number of seats", () => {
    expect(checkDeparture({ ...good, levelId: "", date: "", capacity: "" })).toEqual({ level: "level", date: "date", capacity: "capacity" });
  });

  it("does not accept a return before the departure, but allows no return date and the same day", () => {
    expect(checkDeparture({ ...good, returnDate: "2027-01-01" })).toEqual({ returnDate: "invalid_dates" });
    expect(checkDeparture({ ...good, returnDate: "" })).toEqual({});
    expect(checkDeparture({ ...good, returnDate: "2027-01-12" })).toEqual({});
  });

  it("does not accept more seats taken than seats, or numbers that are not whole", () => {
    expect(checkDeparture({ ...good, seatsSold: "41" })).toEqual({ seatsSold: "seats_over_capacity" });
    expect(checkDeparture({ ...good, seatsSold: "40" })).toEqual({});
    expect(checkDeparture({ ...good, seatsSold: "" })).toEqual({ seatsSold: "invalid" });
    expect(checkDeparture({ ...good, capacity: "1001", seatsSold: "0" })).toEqual({ capacity: "capacity" });
  });

  it("allows an empty hotel distance, but not one over 50 km or a word", () => {
    expect(checkDeparture({ ...good, hotelDistanceM: "" })).toEqual({});
    expect(checkDeparture({ ...good, hotelDistanceM: "50000" })).toEqual({});
    expect(checkDeparture({ ...good, hotelDistanceM: "50001" })).toEqual({ hotel: "invalid" });
    expect(checkDeparture({ ...good, hotelDistanceM: "near" })).toEqual({ hotel: "invalid" });
  });
});

describe("what the form sends", () => {
  it("turns the typed text into numbers, and empty optional fields into null", () => {
    expect(departureBody(good)).toEqual({ levelId: "level-1", date: "2027-01-12", returnDate: "2027-01-26", capacity: 40, seatsSold: 10, hotelDistanceM: 600, includes: ["visa", "flights", "hotels", "transport", "guide"], shown: true });
    expect(departureBody({ ...good, returnDate: "", hotelDistanceM: " " })).toMatchObject({ returnDate: null, hotelDistanceM: null });
  });

  it("starts a new departure with everything included, shown, and no seats taken", () => {
    expect(blankDeparture("x")).toMatchObject({ levelId: "x", seatsSold: "0", shown: true, includes: ["visa", "flights", "hotels", "transport", "guide"] });
  });

  it("fills the form from a departure the API returned, and sends it back unchanged", () => {
    const item: DepartureItem = { id: "d", levelId: "level-1", level: { en: "Standard Umrah" }, date: "2027-01-12", returnDate: null, days: null, capacity: 30, seatsSold: 5, seatsHeld: 2, seatsLeft: 23, hotelDistanceM: null, includes: ["visa"], shown: false };
    const values = departureValues(item);
    expect(values).toEqual({ levelId: "level-1", date: "2027-01-12", returnDate: "", capacity: "30", seatsSold: "5", hotelDistanceM: "", includes: ["visa"], shown: false });
    expect(departureBody(values)).toEqual({ levelId: "level-1", date: "2027-01-12", returnDate: null, capacity: 30, seatsSold: 5, hotelDistanceM: null, includes: ["visa"], shown: false });
  });
});

describe("the places of the tours page", () => {
  it("makes one place per line, trimmed, without empty lines, with Windows or Unix line ends", () => {
    expect(placesFromText("Dinsho\r\n  Hawassa \n\n \nLangano")).toEqual(["Dinsho", "Hawassa", "Langano"]);
    expect(placesFromText("")).toEqual([]);
  });
});
