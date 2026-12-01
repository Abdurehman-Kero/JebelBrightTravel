/** The address a developer's machine uses for the website: a sign that nobody set the real one. */
const DEVELOPMENT_SITE = "http://localhost:3000";

const trim = (value: string) => value.trim().replace(/\/+$/, "");
const isLocal = (value: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(value);

/**
 * Which address the "See it on the website" buttons open. The API's own setting for the website (`FRONTEND_URL`, the address it refreshes
 * the site at) comes first: it is the one that has to be right anyway, and it cannot be left stale in a second place. The portal's `SITE_URL`
 * is only the fallback for when the API did not answer, or still has the developer's default (nobody set the real address there).
 */
export function pickSiteUrl(fromApi: string | null | undefined, fromEnv: string | undefined): string {
  const api = fromApi ? trim(fromApi) : "";
  const env = fromEnv ? trim(fromEnv) : "";
  if (api && !isLocal(api)) return api;
  if (env) return env;
  return api || DEVELOPMENT_SITE;
}
