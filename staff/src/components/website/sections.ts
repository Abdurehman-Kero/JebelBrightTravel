/** The kinds of website content staff keep up to date, each with its own screen under `/website/<kind>`. */
export const websiteSections = ["departures", "levels", "tours", "gallery", "videos", "stories", "offers", "faq", "texts", "contact"] as const;
export type WebsiteSection = (typeof websiteSections)[number];
export const isWebsiteSection = (value: string): value is WebsiteSection => (websiteSections as readonly string[]).includes(value);

/** Where the public website shows each kind, for the "See it on the website" link. */
export const publicPath: Record<WebsiteSection, string> = { departures: "/umrah#plan", levels: "/umrah#plan", tours: "/tours", gallery: "/gallery", videos: "#videos", stories: "#stories-title", offers: "#announcements", faq: "/faq", texts: "/about", contact: "/contact" };
