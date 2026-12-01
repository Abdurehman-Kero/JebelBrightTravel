import { staffApiGet } from "./session";
import { pickSiteUrl } from "./site-url";

/** The public website's address for the "See it on the website" buttons: asked of the API (see `pickSiteUrl` for the order of preference). */
export async function getSiteUrl(): Promise<string> {
  const answer = await staffApiGet<{ url: string }>("/api/staff/admin/website/site-address");
  return pickSiteUrl(answer?.url, process.env.SITE_URL);
}
