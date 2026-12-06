// The photos of Makkah and Madinah behind the service pages' titles (one per main service), and the home page's hero photos.
// Photos: Unsplash License (free for commercial use) and, for Ethiopia, Wikimedia Commons; sources, photographers and
// licences in docs/brand/photo-credits.md. Replace them with the agency's own photos when available: same file names,
// same sizes or larger.
import type { StaticImageData } from "next/image";
import flights from "@/assets/hero/flights-madinah.jpg";
import hajj from "@/assets/hero/hajj-haram.jpg";
import hotels from "@/assets/hero/hotels-makkah.jpg";
import umrah from "@/assets/hero/umrah-makkah.jpg";
import visa from "@/assets/hero/visa-madinah.jpg";
import bale from "@/assets/tours/bale.jpg";
import harar from "@/assets/tours/harar.jpg";

export type HeroSlideId = "umrah" | "hajj" | "visa" | "flights" | "hotels";

export const heroSlides = [
  // `position` keeps each photo's subject visible in both the wide desktop panel and the tall phone crop.
  { id: "umrah", image: umrah, position: "22% 62%", path: "umrah" },
  { id: "hajj", image: hajj, position: "42% 30%", path: "hajj" },
  { id: "visa", image: visa, position: "55% 40%", path: "visas" },
  { id: "flights", image: flights, position: "22% 40%", path: "flights" },
  { id: "hotels", image: hotels, position: "36% 18%", path: "hotels" },
] as const satisfies readonly { id: HeroSlideId; image: StaticImageData; position: string; path: string }[];

export type HeroPhoto = {
  id: string;
  image: StaticImageData;
  /** Focal point on phones and tablets, where the photo fills the whole hero (a tall crop). */
  position: string;
  /** Focal point on wide screens, where the photo is wider than the screen (it reaches past the end edge), so mostly its height is cropped. */
  wide: string;
};

/**
 * The home page's hero photos, in order: the holy cities and Ethiopia take turns, as the brand line says ("across Ethiopia
 * and beyond"). The first is the one visitors see first and the only one loaded at once: the towers by the Haram in Makkah.
 */
export const homeHeroPhotos = [
  { id: "makkah", image: hotels, position: "36% 18%", wide: "50% 4%" },
  { id: "harar", image: harar, position: "62% 50%", wide: "50% 50%" },
  { id: "madinah", image: visa, position: "55% 40%", wide: "50% 38%" },
  { id: "bale", image: bale, position: "74% 50%", wide: "72% 50%" },
  { id: "haram", image: hajj, position: "42% 30%", wide: "50% 32%" },
  { id: "minarets", image: flights, position: "22% 40%", wide: "50% 40%" },
] as const satisfies readonly HeroPhoto[];

/** How long each slide stays, in milliseconds (the one-second crossfade into it included). */
export const SLIDE_MS = 4500;
