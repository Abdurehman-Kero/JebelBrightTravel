import { describe, expect, it } from "vitest";
import { addDays, balance, daysUntil, filterBookings, nextStage, paidPercent, parseFilters, timerState, todayStats, viewCounts, viewIds } from "./rules";
import { bookings, inbox } from "./sample";

describe("reply timer", () => {
  it("is on time under 20 minutes, almost late from 20, late from 30", () => {
    expect([0, 19, 20, 29, 30, 120].map(timerState)).toEqual(["ok", "ok", "soon", "soon", "late", "late"]);
  });
});

describe("stages", () => {
  it("moves one step at a time and stops at the end", () => {
    expect(nextStage("request")).toBe("priced");
    expect(nextStage("tickets")).toBe("ready");
    expect(nextStage("ready")).toBeNull();
    expect(nextStage("lost")).toBeNull();
  });
});

describe("dates and money", () => {
  it("adds days across a month and a year", () => {
    expect(addDays("2026-12-30", 2)).toBe("2027-01-01");
    expect(daysUntil("2027-01-12")).toBe(13);
    expect(daysUntil("2026-12-30")).toBe(0);
  });
  it("works out the balance and the paid share", () => {
    const b = bookings.find((x) => x.ref === "JB-26-483920")!;
    expect(balance(b)).toBe(370000);
    expect(paidPercent(b)).toBe(33);
    expect(balance(bookings.find((x) => x.quote === null)!)).toBe(0);
  });
});

describe("saved views and search", () => {
  it("has a count for every view", () => {
    const counts = viewCounts();
    expect(Object.keys(counts)).toEqual([...viewIds]);
    expect(counts.all).toBe(bookings.length);
  });
  it("finds by reference, name, traveler and phone digits", () => {
    const find = (q: string) => filterBookings(bookings, { view: "all", q, service: "all" }).map((b) => b.ref);
    expect(find("483920")).toEqual(["JB-26-483920"]);
    expect(find("fatuma")).toEqual(["JB-26-483920"]);
    expect(find("+251 91 000 0103")).toEqual(["JB-26-529104"]);
    expect(find("zzz")).toEqual([]);
  });
  it("filters by service on top of a view", () => {
    const flights = filterBookings(bookings, { view: "price", q: "", service: "flights" });
    expect(flights.map((b) => b.ref)).toEqual(["JB-26-529104"]);
  });
  it("ignores unknown values in the address", () => {
    expect(parseFilters({ view: "nonsense", service: "x", q: "  abc  " })).toEqual({ view: "all", q: "abc", service: "all" });
    expect(parseFilters({ view: ["price"], service: "umrah" })).toEqual({ view: "price", q: "", service: "umrah" });
  });
});

describe("Today cards", () => {
  const s = todayStats();
  it("count the same things the lists show", () => {
    expect(s.price.count).toBe(viewCounts().price);
    expect(s.price.count).toBe(inbox.filter((i) => i.kind === "price").length);
    expect(s.price.oldest).toBe(34);
    expect(s.expiring.count).toBe(viewCounts().expiring);
    expect(s.visas.count).toBe(viewCounts().visa);
  });
  it("count receipts to verify, travelers with missing documents and departures", () => {
    expect(s.verify.count).toBe(2);
    expect(s.docs.count).toBe(3);
    expect(s.departures).toEqual({ count: 1, travelers: 10 });
  });
});
