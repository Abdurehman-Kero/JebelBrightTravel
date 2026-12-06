import { describe, expect, it } from "vitest";
import { addisDay, dayHeading, firstUnreadId, groupByDay, listTime, mergeMessages, presenceText, timeOfDay } from "./chat-format";
import type { ChatMessage } from "./types";

const words = { today: "Today", yesterday: "Yesterday" };
const message = (id: string, createdAt: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({ id, mine: false, body: id, createdAt, read: true, replyTo: null, edited: false, pinned: false, forwardedFrom: null, ...extra });
// 2026-12-06 11:42 UTC is 14:42 in Addis Ababa.
const noon = Date.parse("2026-12-06T09:00:00Z");

describe("the chat clock is the agency's (Addis Ababa), the same on every device", () => {
  it("writes the time of day on a 24-hour clock with plain digits", () => {
    expect(timeOfDay("2026-12-06T11:42:00Z")).toBe("14:42");
    expect(timeOfDay("2026-12-06T00:05:00Z")).toBe("03:05");
  });

  it("starts the agency's day three hours before UTC midnight", () => {
    expect(addisDay(Date.parse("2026-12-05T21:30:00Z"))).toBe("2026-12-06");
    expect(addisDay(Date.parse("2026-12-05T20:59:00Z"))).toBe("2026-12-05");
  });

  it("heads a day with Today, Yesterday or its date", () => {
    expect(dayHeading("2026-12-06T08:00:00Z", noon, "en", words)).toBe("Today");
    expect(dayHeading("2026-12-05T08:00:00Z", noon, "en", words)).toBe("Yesterday");
    expect(dayHeading("2026-11-20T08:00:00Z", noon, "en", words)).toBe("20 Nov 2026");
    expect(dayHeading("2026-12-06T08:00:00Z", null, "en", words)).toBe("6 Dec 2026"); // the first render has no clock yet
  });

  it("shows the time for today in the people list, and the date for any other day", () => {
    expect(listTime("2026-12-06T11:42:00Z", noon, "en")).toBe("14:42");
    expect(listTime("2026-12-04T11:42:00Z", noon, "en")).toBe("4 Dec");
    expect(listTime("2026-12-04T11:42:00Z", noon, "om")).toBe("Mud 4");
  });
});

describe("the messages on the screen", () => {
  it("groups them by day, in order", () => {
    const groups = groupByDay([message("a", "2026-12-05T08:00:00Z"), message("b", "2026-12-05T09:00:00Z"), message("c", "2026-12-06T08:00:00Z")]);
    expect(groups.map((g) => [g.day, g.items.map((m) => m.id)])).toEqual([["2026-12-05", ["a", "b"]], ["2026-12-06", ["c"]]]);
  });

  it("puts the unread line before the first message from the other person that was not read", () => {
    expect(firstUnreadId([message("a", "2026-12-05T08:00:00Z"), message("b", "2026-12-05T09:00:00Z", { read: false }), message("c", "2026-12-05T10:00:00Z", { read: false })])).toBe("b");
    expect(firstUnreadId([message("a", "2026-12-05T08:00:00Z", { mine: true, read: false })])).toBeNull();
  });

  it("keeps older messages already loaded, takes the new page, and keeps a message that is still being sent", () => {
    const old = message("old", "2026-12-01T08:00:00Z");
    const latest = [message("n1", "2026-12-05T08:00:00Z"), message("n2", "2026-12-05T09:00:00Z")];
    const sending = message("tmp-1", "2026-12-05T09:30:00Z", { mine: true, pending: true });
    expect(mergeMessages([old, message("n1", "2026-12-05T08:00:00Z", { read: false }), sending], latest).map((m) => m.id)).toEqual(["old", "n1", "n2", "tmp-1"]);
    expect(mergeMessages([], latest).map((m) => m.id)).toEqual(["n1", "n2"]);
  });
});

describe("who is online", () => {
  const t = { online: "online", lastSeen: "last seen {time}", neverSeen: "not seen yet" };
  const ago = (minutes: number) => `${minutes} min ago`;
  const fill = (template: string, time: string) => template.replace("{time}", time);
  it("says online, when they were last seen, or that they never were; nothing before the clock is known", () => {
    expect(presenceText({ online: true, lastSeenAt: null }, noon, t, ago, fill)).toBe("online");
    expect(presenceText({ online: false, lastSeenAt: "2026-12-06T08:55:00Z" }, noon, t, ago, fill)).toBe("last seen 5 min ago");
    expect(presenceText({ online: false, lastSeenAt: null }, noon, t, ago, fill)).toBe("not seen yet");
    expect(presenceText({ online: true, lastSeenAt: null }, null, t, ago, fill)).toBeNull();
  });
});
