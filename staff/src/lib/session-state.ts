// What the Staff Portal knows about the person at the keyboard, and where each state sends them. Pure functions, no network:
// `lib/session.ts` asks the API and passes the answer here, and the tests (session-state.test.ts) cover every state.

/** The two roles of the API (`staffRoles` in packages/shared): "admin" is the CEO, "staff" is everyone else. A type only, so this file stays free of the shared package at run time. */
export type StaffRole = "admin" | "staff";
/** The areas an admin switches on or off for each staff member (`staffAreas` in packages/shared). */
export type StaffArea = "customers" | "umrah_hajj" | "payments" | "website" | "reports";

export type SessionUser = { id: string; name: string; email: string; role: StaffRole; areas: StaffArea[]; language: "en" | "om" | "am" | "ar" };

/**
 * - `anonymous`: nobody is signed in.
 * - `needs-password-change`: signed in with a temporary password (made on the command line): the person must choose their own first.
 * - `ready`: the portal may open.
 * - `unavailable`: the API did not answer properly.
 * There is no second step: a correct password is all anyone needs.
 */
export type SessionState =
  | { status: "anonymous" }
  | { status: "unavailable" }
  | { status: "needs-password-change"; user: SessionUser }
  | { status: "ready"; user: SessionUser };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Reads the answer of `GET /api/staff/auth/me` (its HTTP status and JSON body) into a state. */
export function interpretMe(httpStatus: number, body: unknown): SessionState {
  if (httpStatus === 401) return { status: "anonymous" };
  if (httpStatus !== 200 || !isObject(body) || !isObject(body.user)) return { status: "unavailable" };

  const user = body.user as unknown as SessionUser;
  // The password comes first: a temporary one must not be used any further than the screen that replaces it.
  return body.mustChangePassword === true ? { status: "needs-password-change", user } : { status: "ready", user };
}

/** The page a person in this state belongs on. */
export function homeFor(state: SessionState): string {
  switch (state.status) {
    case "ready":
      return "/";
    case "needs-password-change":
      return "/password/change";
    default:
      return "/sign-in";
  }
}

/** "Hanan Abdi" -> "HA", "Selam" -> "S". Works for any script: it takes the first letter of the first two words. */
export function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "");
  return letters.join("").toUpperCase() || "?";
}
