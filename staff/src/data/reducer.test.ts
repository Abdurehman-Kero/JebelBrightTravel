import { describe, expect, it } from "vitest";
import { bookingReducer } from "./reducer";
import { bookings } from "./sample";

const by = (ref: string) => bookings.find((b) => b.ref === ref)!;
const request = by("JB-26-529131");
const priced = by("JB-26-512377");
const documents = by("JB-26-483920");
const lost = by("JB-26-402310");

describe("sending the price", () => {
  it("moves a request to 'price sent' and remembers the price and how long it is valid", () => {
    const next = bookingReducer(request, { type: "sendPrice", who: "hanan", amount: 150000, validDays: 2 });
    expect(next.stage).toBe("priced");
    expect(next.quote).toBe(150000);
    expect(next.priceValidUntil).toBe("2027-01-01");
    expect(next.waitingMinutes).toBeUndefined();
    expect(next.history.at(-1)).toMatchObject({ kind: "price", who: "hanan", amount: 150000, days: 2, minutesAgo: 0 });
  });
  it("refuses a zero price and a booking that is already further on", () => {
    expect(bookingReducer(request, { type: "sendPrice", who: "hanan", amount: 0, validDays: 1 })).toBe(request);
    expect(bookingReducer(documents, { type: "sendPrice", who: "hanan", amount: 1, validDays: 1 })).toBe(documents);
  });
});

describe("moving forward", () => {
  it("accepts a price, and then the customer owes the money", () => {
    const next = bookingReducer(priced, { type: "advance", who: "hanan" });
    expect(next.stage).toBe("accepted");
    expect(next.payment).toBe("unpaid");
  });
  it("cannot skip the price form or the deposit", () => {
    expect(bookingReducer(request, { type: "advance", who: "hanan" })).toBe(request);
    const accepted = bookingReducer(priced, { type: "advance", who: "hanan" });
    expect(bookingReducer(accepted, { type: "advance", who: "hanan" })).toBe(accepted);
  });
  it("goes through the later steps one by one", () => {
    const next = bookingReducer(documents, { type: "advance", who: "yusuf" });
    expect(next.stage).toBe("visa");
    expect(next.history.at(-1)).toMatchObject({ kind: "stage", stage: "visa", who: "yusuf" });
  });
});

describe("recording a payment", () => {
  it("the first payment on an accepted price is the deposit", () => {
    const accepted = bookingReducer(priced, { type: "advance", who: "hanan" });
    const next = bookingReducer(accepted, { type: "recordPayment", who: "selam", amount: 100000, method: "bank" });
    expect(next.stage).toBe("deposit");
    expect(next.payment).toBe("partly");
    expect(next.paid).toBe(100000);
    expect(next.history.slice(-2).map((h) => h.kind)).toEqual(["payment", "stage"]);
  });
  it("marks the booking paid in full when the balance is covered", () => {
    const next = bookingReducer(documents, { type: "recordPayment", who: "selam", amount: 370000, method: "cash" });
    expect(next.payment).toBe("paid");
    expect(next.stage).toBe("documents");
  });
});

describe("notes, documents and losing a booking", () => {
  it("adds a note or a call, and ignores empty text", () => {
    const next = bookingReducer(documents, { type: "addEntry", who: "hanan", kind: "note", text: "  Called the customer.  " });
    expect(next.history.at(-1)).toMatchObject({ kind: "note", text: "Called the customer." });
    expect(bookingReducer(documents, { type: "addEntry", who: "hanan", kind: "call", text: "   " })).toBe(documents);
  });
  it("verifies, rejects and undoes a document decision", () => {
    const rejected = bookingReducer(documents, { type: "decide", id: "d2", state: "rejected" });
    expect(rejected.documents.find((d) => d.id === "d2")?.state).toBe("rejected");
    const undone = bookingReducer(rejected, { type: "decide", id: "d2", state: "check" });
    expect(undone.documents.find((d) => d.id === "d2")?.state).toBe("check");
  });
  it("closes a booking as lost with a reason, and then only documents can still change", () => {
    const next = bookingReducer(request, { type: "markLost", who: "hanan", reason: "plans" });
    expect(next).toMatchObject({ stage: "lost", lostReason: "plans" });
    expect(bookingReducer(next, { type: "advance", who: "hanan" })).toBe(next);
    expect(bookingReducer(lost, { type: "sendPrice", who: "hanan", amount: 5, validDays: 1 })).toBe(lost);
  });
});
