// SAMPLE gallery for the design preview: the ten photos the site already has. In production the gallery comes from the
// Staff Portal (Website > Gallery): staff upload photos, put them in a category (and an album such as "Umrah, October
// 2026"), write a caption per language, mark favourites, and publish. Photo texts below live in the dictionaries
// (`galleryPage.items`), so each language has its own caption; uploaded photos will carry their captions with them.

import type { StaticImageData } from "next/image";
import flightsMadinah from "@/assets/hero/flights-madinah.jpg";
import hajjHaram from "@/assets/hero/hajj-haram.jpg";
import hotelsMakkah from "@/assets/hero/hotels-makkah.jpg";
import umrahMakkah from "@/assets/hero/umrah-makkah.jpg";
import visaMadinah from "@/assets/hero/visa-madinah.jpg";
import pilgrim from "@/assets/campaign/pilgrim.jpg";
import flagChair from "@/assets/about/flag-chair.jpg";
import bale from "@/assets/tours/bale.jpg";
import harar from "@/assets/tours/harar.jpg";
import sofOmar from "@/assets/tours/sof-omar.jpg";
import type { Dictionary } from "@/i18n/dictionaries/en";

export const galleryCategories = ["umrah", "hajj", "tours", "hotels", "travelers", "team"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryPhoto = {
  id: keyof Dictionary["galleryPage"]["items"];
  image: StaticImageData;
  category: GalleryCategory;
  /** What the "Plan a trip like this" button asks for on the request page. */
  service: "umrah" | "hajj" | "flights" | "visas" | "tours" | "hotels" | "transport";
  /** Keeps the subject visible when the photo is cropped into a tile. */
  position: string;
  featured?: boolean;
};

export const galleryPhotos: GalleryPhoto[] = [
  { id: "umrahMakkah", image: umrahMakkah, category: "umrah", service: "umrah", position: "50% 25%", featured: true },
  { id: "madinahMosque", image: visaMadinah, category: "umrah", service: "umrah", position: "55% 40%", featured: true },
  { id: "harar", image: harar, category: "tours", service: "tours", position: "50% 50%", featured: true },
  { id: "pilgrim", image: pilgrim, category: "travelers", service: "umrah", position: "50% 30%", featured: true },
  { id: "hotelsMakkah", image: hotelsMakkah, category: "hotels", service: "hotels", position: "52% 18%", featured: true },
  { id: "hajjHaram", image: hajjHaram, category: "hajj", service: "hajj", position: "42% 30%" },
  { id: "minarets", image: flightsMadinah, category: "umrah", service: "umrah", position: "50% 40%" },
  { id: "flagMadinah", image: flagChair, category: "umrah", service: "umrah", position: "50% 50%" },
  { id: "bale", image: bale, category: "tours", service: "tours", position: "50% 50%" },
  { id: "sofOmar", image: sofOmar, category: "tours", service: "tours", position: "50% 50%" },
];
