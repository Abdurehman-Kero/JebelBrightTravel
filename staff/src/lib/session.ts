import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { homeFor, interpretMe, type SessionState } from "./session-state";

/** Where the API lives, as seen from this server (not from the browser: the browser only ever talks to this app, see next.config.ts). */
export const API_ORIGIN = process.env.API_ORIGIN ?? "http://127.0.0.1:4000";

/** The API's session cookie: `__Host-sid` normally, `sid` when the API runs with AUTH_COOKIE_SECURE=false. */
export const SESSION_COOKIE_NAMES = ["__Host-sid", "sid"] as const;

/**
 * Who is signed in, asked of the API once per request (React `cache`). Everything that reads staff-only data starts here
 * (this is the "data access layer" of the Next.js authentication guide): layouts do not run again on every client
 * navigation, so each page and each data function checks for itself.
 */
export const getSession = cache(async (): Promise<SessionState> => {
  const jar = await cookies();
  const cookie = SESSION_COOKIE_NAMES.map((name) => ({ name, value: jar.get(name)?.value })).find((entry) => entry.value);
  if (!cookie) return { status: "anonymous" };

  try {
    const response = await fetch(`${API_ORIGIN}/api/staff/auth/me`, {
      headers: { cookie: `${cookie.name}=${cookie.value}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return interpretMe(response.status, await response.json().catch(() => null));
  } catch {
    return { status: "unavailable" };
  }
});

/**
 * A GET to the API as the signed-in person (the session cookie of this request is forwarded). Null when nobody is signed
 * in or the API did not answer with 200; callers decide what that means (an admin-only screen first checks `requireSession`).
 * The same address is asked only once per request (React `cache`): the frame and the Dashboard both read today's numbers.
 */
const getFromApi = cache(async (path: string): Promise<unknown> => {
  const jar = await cookies();
  const cookie = SESSION_COOKIE_NAMES.map((name) => ({ name, value: jar.get(name)?.value })).find((entry) => entry.value);
  if (!cookie) return null;
  try {
    const response = await fetch(`${API_ORIGIN}${path}`, { headers: { cookie: `${cookie.name}=${cookie.value}` }, cache: "no-store", signal: AbortSignal.timeout(5000) });
    return response.ok ? ((await response.json()) as unknown) : null;
  } catch {
    return null;
  }
});

export const staffApiGet = async <T,>(path: string): Promise<T | null> => (await getFromApi(path)) as T | null;

/** For every screen of the portal: the signed-in person, or a redirect to wherever they belong (sign-in, choosing a password). */
export async function requireSession() {
  const state = await getSession();
  if (state.status !== "ready") redirect(state.status === "unavailable" ? "/sign-in?e=unavailable" : homeFor(state));
  return state;
}
