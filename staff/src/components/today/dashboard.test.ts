import { describe, expect, it } from "vitest";
import { addisNow, dayPart, splitMinutes, taskRows } from "./dashboard";

const open = (reference: string, waitingMinutes: number | null) => ({ kind: "price" as const, reference, name: "A", waitingMinutes });
const done = (reference: string) => ({ kind: "docs" as const, reference, name: "B", at: "2026-12-05T08:00:00Z" });

describe("the greeting", () => {
  it("follows the clock in Addis Ababa", () => {
    expect(addisNow(new Date("2026-12-04T22:15:00Z"))).toEqual({ date: "2026-12-05", hour: 1 });
    expect([dayPart(0), dayPart(11), dayPart(12), dayPart(16), dayPart(17), dayPart(23)]).toEqual(["morning", "morning", "afternoon", "afternoon", "evening", "evening"]);
  });
});

describe("My tasks", () => {
  const many = [open("a", null), open("b", 5), open("c", 90), open("d", 40), open("e", 1)];

  it("shows three open tasks, the longest wait first, when nothing is finished yet", () => {
    expect(taskRows(many, []).waiting.map((task) => task.reference)).toEqual(["c", "d", "b"]);
  });

  it("always keeps a row for something finished today", () => {
    const rows = taskRows(many, [done("x"), done("y")]);
    expect(rows.waiting).toHaveLength(2);
    expect(rows.finished.map((task) => task.reference)).toEqual(["x"]);
  });

  it("fills the free rows with finished tasks", () => {
    const rows = taskRows([open("a", 3)], [done("x"), done("y"), done("z"), done("w")]);
    expect(rows.finished.map((task) => task.reference)).toEqual(["x", "y"]);
  });
});

describe("active time", () => {
  it("splits into hours and minutes", () => {
    expect(splitMinutes(150)).toEqual({ h: 2, m: 30 });
    expect(splitMinutes(45)).toEqual({ h: 0, m: 45 });
  });
});
