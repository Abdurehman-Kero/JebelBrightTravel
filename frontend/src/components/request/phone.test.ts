import { describe, expect, it } from "vitest";
import { isValidPhone } from "./phone";

// The form must accept exactly what the API accepts, so a visitor is told about a mistake before sending, not by a failed request.
describe("isValidPhone", () => {
  it("accepts the ways people type an Ethiopian number, and numbers from abroad", () => {
    for (const value of ["0912 289 996", "+251 91 228 9996", "251912289996", "00251912289996", "912289996", "0116 67 1234", "+966 5 5123 4567", "0044 20 7946 0958", " (+251) 912-289-996 "]) expect(isValidPhone(value), value).toBe(true);
  });

  it("refuses words, empty text, too few or too many digits, and an Ethiopian number with the wrong length", () => {
    for (const value of ["", "   ", "call me", "123", "+251 91 228 99", "+2519122899961", "0912 289 99", "+0 912 289 996", "0912 289 996 ext 5"]) expect(isValidPhone(value), value).toBe(false);
  });
});
