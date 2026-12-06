import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/config";

// The website's content that people keep up to date in the Staff Portal (Website area): gallery photos, trip videos,
// traveler stories, announcement posters, Umrah departures, tours, page texts, questions and answers and contact details. It lives in the database; the API serves the published part at
// /api/public/... and these functions read it. Every function is cached (`use cache`) and tagged, and the API calls
// POST /api/revalidate with the tag when something changes, so an edit shows up within seconds while visitors always get a
// prerendered page. No price ever comes through here (decision D1).
//
// If the API cannot be reached (it is down, or not started while the site builds) a function returns an empty list and is
// cached for only a few seconds, so the sections hide for a moment instead of the build or the page failing.

const API_ORIGIN = process.env.API_ORIGIN ?? "http://127.0.0.1:4000";

/** A text in several languages as the API stores it: English always, the others where written. */
export type Texts = { en: string } & Partial<Record<Locale, string>>;

/** The text in the visitor's language, or English when that language has none yet. */
export function pickText(text: Texts | null | undefined, locale: Locale): string {
  if (!text) return "";
  const own = text[locale];
  return own !== undefined && own.trim() !== "" ? own : text.en;
}

/** A picture as `next/image` takes it (the shape of a static import). Served from our own domain: `/media/<key>` is forwarded to the API. */
export type Pic = { src: string; width: number; height: number };
type ApiImage = { url: string; width: number; height: number };
const pic = (image: ApiImage | null): Pic | null => (image ? { src: image.url, width: image.width, height: image.height } : null);

/** The services of the website's request form (the API says `visa`, `flight`, `tour`, `hotel`). */
export type ServiceId = "umrah" | "hajj" | "flights" | "visas" | "tours" | "hotels" | "transport";
const serviceIds: Record<string, ServiceId> = { umrah: "umrah", hajj: "hajj", flight: "flights", visa: "visas", tour: "tours", hotel: "hotels", transport: "transport" };
const toService = (key: string | null): ServiceId => serviceIds[key ?? ""] ?? "umrah";

async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_ORIGIN}${path}`, { signal: AbortSignal.timeout(5000) });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

// ── Gallery ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export const galleryCategories = ["umrah", "hajj", "tours", "hotels", "travelers", "team"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryItem = {
  id: string;
  image: Pic;
  category: GalleryCategory;
  /** What the "Plan a trip like this" button asks for on the request page. */
  service: ServiceId;
  /** `object-position` that keeps the subject visible when the photo is cropped into a tile. */
  position: string;
  featured: boolean;
  caption: Texts;
};
type ApiGallery = { id: string; image: ApiImage; category: GalleryCategory; service: string | null; focusX: number; focusY: number; caption: Texts; featured: boolean };

export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag("gallery");
  const data = await read<ApiGallery[]>("/api/public/gallery");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return [];
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data.map((item) => ({
    id: item.id,
    image: pic(item.image)!,
    category: item.category,
    service: toService(item.service),
    position: `${item.focusX}% ${item.focusY}%`,
    featured: item.featured,
    caption: item.caption,
  }));
}

// ── Trip videos ──────────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * A video as the Staff Portal saved it: `url` is where it lives (always: the "Open on ..." link), `platform` the name of that website.
 * A `youtube` or `tiktok` video with an `id` plays on our pages (loaded only when a visitor taps it); a `link` (Instagram, Facebook,
 * a TikTok short link we could not look up...) is a card that opens its own website.
 */
export type VideoRef = { provider: "youtube" | "tiktok" | "link"; id: string | null; url: string; shape?: "wide" | "phone"; platform: string };

export type VideoCategory = "umrah" | "hajj" | "tours" | "story";
export type TripVideo = { id: string; video: VideoRef; category: VideoCategory; duration: string; title: Texts; cover: Pic | null };
type ApiVideo = { id: string; video: VideoRef; category: VideoCategory; duration: string | null; title: Texts; cover: ApiImage | null };

export async function getVideos(): Promise<TripVideo[]> {
  "use cache";
  cacheTag("videos");
  const data = await read<ApiVideo[]>("/api/public/videos");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return [];
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data.map((video) => ({ id: video.id, video: video.video, category: video.category, duration: video.duration ?? "", title: video.title, cover: pic(video.cover) }));
}

// ── Traveler stories ─────────────────────────────────────────────────────────────────────────────────────────────────
export type TravelerStory = { id: string; name: string; quote: Texts; detail: Texts | null; video: VideoRef | null; duration: string; cover: Pic | null };
type ApiStory = { id: string; name: string; text: Texts; detail: Texts | null; video: VideoRef | null; duration: string | null; cover: ApiImage | null };

export async function getStories(): Promise<TravelerStory[]> {
  "use cache";
  cacheTag("stories");
  const data = await read<ApiStory[]>("/api/public/stories");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return [];
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data.map((story) => ({ id: story.id, name: story.name, quote: story.text, detail: story.detail, video: story.video, duration: story.duration ?? "", cover: pic(story.cover) }));
}

// ── Announcement posters ─────────────────────────────────────────────────────────────────────────────────────────────
export type Poster = { id: string; image: Pic; title: Texts; service: ServiceId; linkUrl: string | null };
type ApiOffer = { id: string; image: ApiImage | null; title: Texts; service: string | null; linkUrl: string | null };

export async function getPosters(): Promise<Poster[]> {
  "use cache";
  cacheTag("offers");
  const data = await read<ApiOffer[]>("/api/public/offers");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return [];
  }
  // The API already holds back posters outside their dates; a poster that ends tomorrow is hidden within `revalidate`.
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data.flatMap((offer) => (offer.image ? [{ id: offer.id, image: pic(offer.image)!, title: offer.title, service: toService(offer.service), linkUrl: offer.linkUrl }] : []));
}

// ── Umrah departures ─────────────────────────────────────────────────────────────────────────────────────────────────
export type DepartureInclude = "visa" | "flights" | "hotels" | "transport" | "guide";
/**
 * One Umrah departure a visitor can ask about: its level (Economy, Standard...), the day it leaves, how many days it lasts, the seats
 * LEFT and what a card shows. `days` and `hotelDistanceM` are null until staff fill them in. Never a price (decision D1).
 */
export type Departure = { id: string; level: Texts; date: string; days: number | null; seatsLeft: number; hotelDistanceM: number | null; includes: DepartureInclude[] };

/** Soonest first; shown ones that have not left yet. Empty when there are none or the API cannot be reached. */
export async function getDepartures(): Promise<Departure[]> {
  "use cache";
  cacheTag("departures");
  const data = await read<Departure[]>("/api/public/departures");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return [];
  }
  // A departure that leaves today drops out of the list within `revalidate` (the API only lists days from today on).
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data;
}

// ── Tours in Ethiopia ────────────────────────────────────────────────────────────────────────────────────────────────
/** The groups the Tours page filters by (the API's list). */
export const tourThemes = ["nature", "wildlife", "culture", "relax"] as const;
export type TourTheme = (typeof tourThemes)[number];
/** A list of short lines in every language that has them. */
export type Lines = { en: string[] } & Partial<Record<Locale, string[]>>;
export const pickLines = (lines: Lines | null, locale: Locale): string[] => (lines ? (lines[locale]?.length ? lines[locale] : lines.en) : []);

/** One tour package: what its card shows and what its page tells. Only the name and short description are always there. */
export type Tour = {
  id: string;
  /** The end of its page's address: `/<language>/tours/<slug>`. */
  slug: string;
  title: Texts;
  text: Texts;
  location: Texts | null;
  category: Texts | null;
  theme: TourTheme | null;
  days: number | null;
  nights: number | null;
  rating: number | null;
  details: Texts | null;
  includes: Lines | null;
  highlight: Texts | null;
  /** Null until a photo of the place is uploaded: the page then shows a plain brand card. */
  image: Pic | null;
  credit: string | null;
  /** `object-position` that keeps the subject visible when the photo is cropped. */
  position: string;
  featured: boolean;
};
type ApiTour = Omit<Tour, "image" | "credit" | "position"> & { photo: ApiImage | null; photoCredit: string | null; focusX: number; focusY: number };

/** The tour packages in the order staff set, and the other places the Tours page names. Empty when the API cannot be reached. */
export async function getTours(): Promise<{ tours: Tour[]; places: string[] }> {
  "use cache";
  cacheTag("tours");
  const data = await read<{ tours: ApiTour[]; places: string[] }>("/api/public/tours");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return { tours: [], places: [] };
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return {
    tours: data.tours.map(({ photo, photoCredit, focusX, focusY, ...tour }) => ({ ...tour, image: pic(photo), credit: photoCredit, position: `${focusX}% ${focusY}%` })),
    places: data.places,
  };
}

// ── Page texts ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** The texts staff wrote in the Staff Portal's Website > Page texts, by key (the key is the text's place in the dictionaries). */
export type PageTexts = Record<string, Texts>;

/** Empty when staff wrote nothing or the API cannot be reached: every text then shows the website's built-in wording. */
export async function getPageTexts(): Promise<PageTexts> {
  "use cache";
  cacheTag("texts");
  const data = await read<PageTexts>("/api/public/texts");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return {};
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data;
}

// ── Questions and answers ────────────────────────────────────────────────────────────────────────────────────────────
/** What a question is about: the general ones, or one service page (hotels and transport share `hotel`). */
export type FaqTopic = "general" | "umrah" | "hajj" | "visa" | "flight" | "hotel" | "tour";
export type FaqEntry = { id: string; topic: FaqTopic; question: Texts; answer: Texts };

/**
 * Every published question, in order (the pages pick their topic, see `lib/faq.ts`). `null` when the API cannot be reached: the
 * pages then show the questions built into the dictionaries, so a visitor never meets an empty FAQ because of an outage.
 */
export async function getFaq(): Promise<FaqEntry[] | null> {
  "use cache";
  cacheTag("faq");
  const data = await read<FaqEntry[]>("/api/public/faq");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return null;
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data;
}

// ── Contact details ──────────────────────────────────────────────────────────────────────────────────────────────────
export type SiteDetails = {
  phones: { display: string; tel: string; whatsapp: boolean; telegram: boolean }[];
  emails: { label: string; address: string }[];
  address: { lines: string[]; city?: string; country?: string } | null;
  mapUrl: string | null;
  hours: Texts | null;
  socials: Partial<Record<"facebook" | "instagram" | "youtube" | "tiktok" | "telegram" | "x", string>>;
  licenseNumber: string | null;
};

/** Empty when nothing was saved yet or the API is down: the caller keeps its built-in details for the empty parts. */
export async function getSite(): Promise<SiteDetails> {
  "use cache";
  cacheTag("site");
  const data = await read<SiteDetails>("/api/public/site");
  if (!data) {
    cacheLife({ stale: 300, revalidate: 15, expire: 86400 });
    return { phones: [], emails: [], address: null, mapUrl: null, hours: null, socials: {}, licenseNumber: null };
  }
  cacheLife({ stale: 300, revalidate: 120, expire: 86400 });
  return data;
}
