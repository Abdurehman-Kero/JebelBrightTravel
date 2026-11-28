// Hero slides: one per main service, photographed in Makkah and Madinah (owner request).
// Photos: Unsplash License (free for commercial use); sources and photographers in docs/brand/photo-credits.md.
// Replace them with the agency's own photos when available: same file names, same sizes or larger.
import type { StaticImageData } from "next/image";
import flights from "@/assets/hero/flights-madinah.jpg";
import hajj from "@/assets/hero/hajj-haram.jpg";
import hotels from "@/assets/hero/hotels-makkah.jpg";
import umrah from "@/assets/hero/umrah-makkah.jpg";
import visa from "@/assets/hero/visa-madinah.jpg";

export type HeroSlideId = "umrah" | "hajj" | "visa" | "flights" | "hotels";

export const heroSlides = [
  // `position` keeps each photo's subject visible in both the wide desktop panel and the tall phone crop.
  { id: "umrah", image: umrah, position: "22% 62%", path: "umrah", service: "umrah" },
  { id: "hajj", image: hajj, position: "42% 30%", path: "hajj", service: "hajj" },
  { id: "visa", image: visa, position: "55% 40%", path: "visas", service: "visas" },
  { id: "flights", image: flights, position: "50% 40%", path: "flights", service: "flights" },
  { id: "hotels", image: hotels, position: "52% 18%", path: "hotels", service: "hotels" },
] as const satisfies readonly { id: HeroSlideId; image: StaticImageData; position: string; path: string; service: string }[];

/** How long each slide stays, in milliseconds. */
export const SLIDE_MS = 6500;
