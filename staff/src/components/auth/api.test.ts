import { describe, expect, it } from "vitest";
import { en } from "@/i18n/dictionaries/en";
import { commonErrorMessage, passwordErrorMessage, signInErrorMessage } from "./api";

const t = en.auth;
const failure = (status: number, code: string | null = null, retryAfterSeconds: number | null = null, reasons: string[] = []) => ({ kind: "error" as const, status, code, retryAfterSeconds, reasons });

describe("messages for a failed request", () => {
  it("names the real problem on the sign-in form", () => {
    expect(signInErrorMessage(failure(401, "invalid_credentials"), t)).toBe(t.signIn.errors.invalid);
    expect(signInErrorMessage(failure(400), t)).toBe(t.signIn.errors.invalid);
    expect(signInErrorMessage(failure(429, "too_many_attempts", 840), t)).toBe("Too many wrong passwords. Try again in 14 min.");
    expect(signInErrorMessage(failure(429, "too_many_attempts", 30), t)).toBe("Too many wrong passwords. Try again in 1 min.");
    expect(signInErrorMessage(failure(429), t)).toBe(t.errors.tooMany);
  });

  it("handles the problems every form shares", () => {
    expect(commonErrorMessage({ kind: "network" }, t)).toBe(t.errors.unreachable);
    expect(commonErrorMessage(failure(403), t)).toBe(t.errors.origin);
    expect(commonErrorMessage(failure(502), t)).toBe(t.errors.unavailable);
    expect(commonErrorMessage(failure(418), t)).toBe(t.errors.generic);
  });
});

describe("messages for the change-password form", () => {
  it("tells a wrong current password from a refused new one", () => {
    expect(passwordErrorMessage(failure(401, "invalid_credentials"), t)).toBe(t.password.errors.wrongCurrent);
    expect(passwordErrorMessage(failure(429, "too_many_attempts", 600), t)).toBe("Too many wrong passwords. Try again in 10 min.");
  });

  it("lists every reason the API gave for refusing the new password", () => {
    expect(passwordErrorMessage(failure(400, "weak_password", null, ["too_short", "common"]), t)).toBe(`${t.password.errors.too_short} ${t.password.errors.common}`);
    expect(passwordErrorMessage(failure(400, "weak_password", null, ["something_new"]), t)).toBe(t.password.errors.weak);
    expect(passwordErrorMessage(failure(400, "weak_password"), t)).toBe(t.password.errors.weak);
  });

  it("falls back to the shared messages", () => {
    expect(passwordErrorMessage({ kind: "network" }, t)).toBe(t.errors.unreachable);
  });
});
