import { describe, expect, it } from "vitest";
import { fmt, formatDate, formatDayTitle, formatNumber, initialsOf, isolate } from "./format";

describe("formatDate", () => {
  it("writes the same date for every language, from fixed tables (not from Intl, which differs between Node and browsers)", () => {
    expect(formatDate("2027-01-12", "en")).toBe("12 Jan 2027");
    expect(formatDate("2027-01-12", "om")).toBe("Ama 12, 2027");
    expect(formatDate("2027-01-12", "am")).toBe("ጃን 12 2027");
    expect(formatDate("2027-01-12", "ar")).toBe("12 يناير 2027");
  });

  it("does not pad the day and has a name for every month", () => {
    expect(formatDate("2027-03-05", "en")).toBe("5 Mar 2027");
    for (const locale of ["en", "om", "am", "ar"] as const) {
      for (let month = 1; month <= 12; month++) {
        const text = formatDate(`2027-${String(month).padStart(2, "0")}-01`, locale);
        expect(text).not.toContain("undefined");
        expect(text).toContain("2027");
      }
    }
  });
});

describe("formatDayTitle", () => {
  it("puts the month first in English only", () => {
    expect(formatDayTitle("2026-12-05", "en")).toBe("Dec 5, 2026");
    expect(formatDayTitle("2026-12-05", "ar")).toBe(formatDate("2026-12-05", "ar"));
  });
});

describe("formatNumber", () => {
  it("groups thousands with a comma and 0-9 digits in every language", () => {
    for (const locale of ["en", "om", "am", "ar"] as const) {
      expect(formatNumber(185000, locale)).toBe("185,000");
      expect(formatNumber(1234567, locale)).toBe("1,234,567");
      expect(formatNumber(950, locale)).toBe("950");
      expect(formatNumber(0, locale)).toBe("0");
    }
  });

  it("rounds to whole birr", () => {
    expect(formatNumber(999.6, "en")).toBe("1,000");
  });
});

describe("isolate", () => {
  it("wraps text in a left-to-right isolate for right-to-left languages only", () => {
    expect(isolate("185,000 ETB", "en")).toBe("185,000 ETB");
    expect(isolate("185,000 ETB", "am")).toBe("185,000 ETB");
    expect(isolate("185,000 ETB", "ar")).toBe("⁦185,000 ETB⁩");
  });
});

describe("helpers", () => {
  it("fills placeholders and leaves unknown ones alone", () => {
    expect(fmt("Travelers: {n}", { n: 3 })).toBe("Travelers: 3");
    expect(fmt("Hello {name} {other}", { name: "Hanan" })).toBe("Hello Hanan {other}");
  });

  it("takes the first letters of the first two names", () => {
    expect(initialsOf("Abdi Hassan")).toBe("AH");
    expect(initialsOf("  mulu  ")).toBe("M");
    expect(initialsOf("አበበ በቀለ ተስፋዬ")).toBe("አበ");
  });
});
