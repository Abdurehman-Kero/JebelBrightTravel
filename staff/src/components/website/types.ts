import type { Dictionary } from "@/i18n/dictionaries/en";
import type { VideoShape } from "./video-link-kind";

/** The languages of the public website (the portal's own interface has four of them). English is required, the rest fall back to it. */
export const textLanguages = ["en", "om", "am", "ar", "so", "ti"] as const;
export type TextLanguage = (typeof textLanguages)[number];
export const languageNames: Record<TextLanguage, string> = { en: "English", om: "Afaan Oromoo", am: "አማርኛ", ar: "العربية", so: "Soomaali", ti: "ትግርኛ" };

/** A text in several languages, as the API stores it. */
export type Texts = { en: string } & Partial<Record<Exclude<TextLanguage, "en">, string>>;
export const emptyTexts = (): Texts => ({ en: "" });
/** What to send: no empty languages (they would only say "nothing" instead of falling back to English). */
export const cleanTexts = (texts: Texts): Texts => Object.fromEntries(Object.entries(texts).filter(([, value]) => typeof value === "string" && value.trim() !== "")) as Texts;

/** A stored picture: `key` builds its address. */
export type Img = { id: string; key: string; width: number; height: number };
/** Where the Staff Portal shows a stored picture (the same-origin forward of the API's public route). */
export const pictureUrl = (key: string) => `/api/public/media/${key}`;

export const galleryCategories = ["umrah", "hajj", "tours", "hotels", "travelers", "team"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];
export const videoCategories = ["umrah", "hajj", "tours", "story"] as const;
export type VideoCategory = (typeof videoCategories)[number];
/** The services a piece of content can point at (the API's keys, not the website's plural words). */
export const serviceKeys = ["umrah", "hajj", "visa", "flight", "tour", "hotel", "transport"] as const;
export type ServiceKey = (typeof serviceKeys)[number];
/** The portal's own service names, keyed by the API's service key. */
export const serviceLabelKey: Record<ServiceKey, keyof Dictionary["services"]> = { umrah: "umrah", hajj: "hajj", visa: "visas", flight: "flights", tour: "tours", hotel: "hotels", transport: "transport" };

export type GalleryItem = { id: string; image: Img; category: GalleryCategory; serviceKey: ServiceKey | null; focusX: number; focusY: number; caption: Texts; featured: boolean; position: number; published: boolean };
/**
 * A video as the API stores it: where it lives (`url`, always) and the name of that website; a `youtube` or `tiktok` video with an `id`
 * plays on the public website, a `link` (any other website) opens there. `shape` is how it was made: upright for phones, or wide.
 */
export type VideoRef = { provider: "youtube" | "tiktok" | "link"; id: string | null; url: string; shape: VideoShape; platform: string };
export type VideoItem = { id: string; video: VideoRef; category: VideoCategory; duration: string | null; title: Texts; cover: Img | null; position: number; published: boolean };
export type StoryItem = { id: string; name: string; serviceKey: ServiceKey | null; text: Texts; detail: Texts | null; video: VideoRef | null; duration: string | null; cover: Img | null; consentGiven: boolean; position: number; published: boolean };
/** An Umrah level (Economy, Standard, Ramadan...): the package every Umrah departure belongs to. */
export type LevelItem = { id: string; title: Texts; published: boolean; position: number; departureCount: number };
/** What a departure includes (the API's list; the website draws an icon for each). */
export const packageIncludes = ["visa", "flights", "hotels", "transport", "guide"] as const;
export type PackageInclude = (typeof packageIncludes)[number];
/** One Umrah departure. Days and seats left are worked out by the API; `seatsHeld` is set by the booking system, not typed. */
export type DepartureItem = {
  id: string;
  levelId: string;
  level: Texts;
  date: string;
  returnDate: string | null;
  days: number | null;
  capacity: number;
  seatsSold: number;
  seatsHeld: number;
  seatsLeft: number;
  hotelDistanceM: number | null;
  includes: PackageInclude[];
  shown: boolean;
};
/** The groups the website's tours are filtered by (the API's list). */
export const tourThemes = ["nature", "wildlife", "culture", "relax"] as const;
export type TourTheme = (typeof tourThemes)[number];
/** A tour package inside Ethiopia: a card on the website and a page of its own. `includes` is typed one per line. */
export type TourItem = {
  id: string;
  title: Texts;
  text: Texts;
  location: Texts | null;
  category: Texts | null;
  theme: TourTheme | null;
  days: number | null;
  nights: number | null;
  rating: number | null;
  details: Texts | null;
  includes: Texts | null;
  highlight: Texts | null;
  photo: Img | null;
  photoCredit: string | null;
  focusX: number;
  focusY: number;
  featured: boolean;
  position: number;
  published: boolean;
};
/** A text of the website that staff edit (About, why us, how it works, the About page, the legal pages), with what is saved for it. */
export type PageTextKind = "title" | "subtitle" | "text" | "missionTitle" | "mission" | "visionTitle" | "vision" | "quote" | "quoteBy" | "body";
export type PageTextField = { key: string; kind: PageTextKind; item?: number; rows: number; accent?: boolean };
export type PageTextGroup = { id: string; page: "home" | "about" | "legal"; itemLabel?: "item" | "step"; fields: readonly PageTextField[] };
/** `value` is null while nothing is saved: the website then shows its built-in wording (a legal page: that it is being prepared). */
export type PageTextEntry = { key: string; value: Texts | null; updatedAt: string | null };

/** What a question is about: the general ones or one service (hotels and transport share `hotel`). The public site's FAQ page lists every topic. */
export const faqTopics = ["general", "umrah", "hajj", "visa", "flight", "hotel", "tour"] as const;
export type FaqTopic = (typeof faqTopics)[number];
export type FaqItem = { id: string; topic: FaqTopic; question: Texts; answer: Texts; position: number; published: boolean };
export type OfferStatus = "draft" | "published" | "archived";
export type OfferItem = { id: string; title: Texts; text: Texts | null; serviceKey: ServiceKey | null; image: Img | null; linkUrl: string | null; startsAt: string; endsAt: string; status: OfferStatus };
export type SocialKey = "facebook" | "instagram" | "youtube" | "tiktok" | "telegram" | "x";
export const socialKeys: SocialKey[] = ["facebook", "instagram", "youtube", "tiktok", "telegram", "x"];
/** The contact details as the API stores them: phones say where they can be reached, emails have a label, the address is lines. */
export type SitePhone = { display: string; tel: string; whatsapp: boolean; telegram: boolean };
export type SiteEmail = { label: string; address: string };
export type SiteAddress = { lines: string[]; city?: string; country?: string };
export type SiteDetails = {
  phones: SitePhone[];
  emails: SiteEmail[];
  address: SiteAddress | null;
  mapUrl: string | null;
  hours: Texts | null;
  socials: Partial<Record<SocialKey, string>>;
  licenseNumber: string | null;
};

/** The texts the Website screens need. They are client components, so only these parts of the dictionary are sent to the browser. */
export type WebsiteLabels = { website: Dictionary["website"]; services: Dictionary["services"]; auth: Pick<Dictionary["auth"], "errors"> };
