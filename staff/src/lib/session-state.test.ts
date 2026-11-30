import { describe, expect, it } from "vitest";
import { homeFor, initialsOf, interpretMe, type SessionState, type StaffArea, type StaffRole } from "./session-state";

const user = { id: "u1", name: "Hanan Abdi", email: "hanan@example.test", role: "staff" as StaffRole, areas: ["customers", "umrah_hajj"] as StaffArea[], language: "en" as const };
const me = (role: StaffRole = user.role) => ({ user: { ...user, role } });

describe("interpretMe", () => {
  it("opens the portal for staff and for the CEO alike: a correct password is all anyone needs", () => {
    expect(interpretMe(200, me("staff")).status).toBe("ready");
    expect(interpretMe(200, me("admin")).status).toBe("ready");
  });

  it("keeps who the person is and what they may open", () => {
    const state = interpretMe(200, me("staff"));
    expect(state.status === "ready" && state.user.areas).toEqual(["customers", "umrah_hajj"]);
  });

  it("tells no session from a broken answer", () => {
    expect(interpretMe(401, { message: "Unauthorized" }).status).toBe("anonymous");
    expect(interpretMe(401, null).status).toBe("anonymous");
  });

  it("treats anything unexpected as the server being unavailable, never as signed in", () => {
    expect(interpretMe(500, null).status).toBe("unavailable");
    expect(interpretMe(200, null).status).toBe("unavailable");
    expect(interpretMe(200, { user: null }).status).toBe("unavailable");
    expect(interpretMe(403, { error: "admin_only" }).status).toBe("unavailable");
  });
});

describe("a temporary password", () => {
  it("must be replaced before anything else", () => {
    expect(interpretMe(200, { ...me(), mustChangePassword: true }).status).toBe("needs-password-change");
    expect(interpretMe(200, { ...me(), mustChangePassword: false }).status).toBe("ready");
  });
});

describe("homeFor", () => {
  const cases: [SessionState, string][] = [
    [{ status: "ready", user }, "/"],
    [{ status: "needs-password-change", user }, "/password/change"],
    [{ status: "anonymous" }, "/sign-in"],
    [{ status: "unavailable" }, "/sign-in"],
  ];
  it.each(cases)("%j goes to %s", (state, path) => expect(homeFor(state)).toBe(path));
});

describe("names", () => {
  it("makes initials in any script", () => {
    expect(initialsOf("Hanan Abdi")).toBe("HA");
    expect(initialsOf("  selam  ")).toBe("S");
    expect(initialsOf("ሰላም ተስፋዬ ባልቻ")).toBe("ሰተ");
    expect(initialsOf("")).toBe("?");
  });
});
