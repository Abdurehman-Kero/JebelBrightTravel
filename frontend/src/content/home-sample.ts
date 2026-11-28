// SAMPLE CONTENT for the design preview. Every item renders a visible "Sample" badge.
// It is replaced by real content from the API (milestone M3) and must never ship to production as is.

import type { StaticImageData } from "next/image";
import bale from "@/assets/tours/bale.jpg";
import harar from "@/assets/tours/harar.jpg";
import sofOmar from "@/assets/tours/sof-omar.jpg";
import familyJun from "@/assets/announcements/family-jun.jpg";
import umrahAug from "@/assets/announcements/umrah-aug.jpg";
import umrahDec from "@/assets/announcements/umrah-dec.jpg";
import umrahOct from "@/assets/announcements/umrah-oct.jpg";

export type VideoCategory = "umrah" | "hajj" | "tours" | "story";

export type TripVideo = {
  id: "umrahGroup" | "madinah" | "hajj" | "harar" | "family";
  category: VideoCategory;
  duration: string;
  /** YouTube video id from the agency's channel. Empty for samples: the player shows a notice instead. */
  youtubeId: string | null;
  sample: boolean;
};

// Preview videos: real public YouTube videos (other channels' work) that allow embedding, shown only so the
// design can be judged with real playback. They keep the "Sample" badge. Replace with the agency's own videos
// (same shape: YouTube id and length) when its channel is ready.
export const sampleVideos: TripVideo[] = [
  { id: "umrahGroup", category: "umrah", duration: "3:13", youtubeId: "YiCrPaeUESg", sample: true },
  { id: "madinah", category: "umrah", duration: "5:38", youtubeId: "Abb3gQoarRI", sample: true },
  { id: "hajj", category: "hajj", duration: "33:55", youtubeId: "NE1w571UOQc", sample: true },
  { id: "family", category: "story", duration: "12:20", youtubeId: "YfgiGdI0m88", sample: true },
  { id: "harar", category: "tours", duration: "35:20", youtubeId: "8KmTcbzglHw", sample: true },
];

// Announcement posters (owner request). In production they come from the Staff Portal: a graphic uploaded by
// staff (image, its size, a title per language, the related service, optional link, start and end dates, order).
// These four are the owner's own co-branded posters, used as mock content until then.
export type Announcement = {
  id: "umrahDec" | "umrahOct" | "umrahAug" | "family";
  image: StaticImageData;
  /** Service the poster is about; the card opens the request form for it. */
  service: "umrah" | "hajj" | "flights" | "visas" | "tours" | "hotels" | "transport";
  sample: boolean;
};

export const sampleAnnouncements: Announcement[] = [
  { id: "umrahDec", image: umrahDec, service: "umrah", sample: true },
  { id: "umrahOct", image: umrahOct, service: "umrah", sample: true },
  { id: "umrahAug", image: umrahAug, service: "umrah", sample: true },
  { id: "family", image: familyJun, service: "umrah", sample: true },
];

export type Departure = {
  id: string;
  level: "ramadan" | "standard" | "economy";
  days: number;
  /** ISO date (fixed, so pages prerender statically). */
  date: string;
  seatsLeft: number;
  hotelDistanceM: number;
  includes: ("visa" | "flights" | "hotels" | "transport" | "guide")[];
  sample: boolean;
};

export const sampleDepartures: Departure[] = [
  { id: "std-2027-01-12", level: "standard", days: 14, date: "2027-01-12", seatsLeft: 8, hotelDistanceM: 600, includes: ["visa", "flights", "hotels", "transport", "guide"], sample: true },
  { id: "ram-2027-02-24", level: "ramadan", days: 15, date: "2027-02-24", seatsLeft: 4, hotelDistanceM: 300, includes: ["visa", "flights", "hotels", "transport", "guide"], sample: true },
  { id: "eco-2027-03-20", level: "economy", days: 10, date: "2027-03-20", seatsLeft: 12, hotelDistanceM: 900, includes: ["visa", "flights", "hotels", "transport"], sample: true },
  // Sold out: shows how a full departure looks on the Umrah page (the home page lists only the first three).
  { id: "std-2027-04-10", level: "standard", days: 14, date: "2027-04-10", seatsLeft: 0, hotelDistanceM: 600, includes: ["visa", "flights", "hotels", "transport", "guide"], sample: true },
];

// All destinations of the tours page (owner's list). Three are featured with a photo card on the home page
// (Sof Omar, Harar Jugol, Bale Mountains with Dinsho); the others show as place pills with a "view all" button
// that opens the full tours page (/tours, built later). Names are proper nouns, kept in Latin letters.
export const otherTourPlaces = [
  "Dinsho",
  "Wendo",
  "Hawassa",
  "Beynuna Village",
  "Doho Lodge",
  "Arba Minch",
  "Sannate",
  "Qondodo",
  "Asgori",
  "Wenchi",
  "Langano",
  "Bishoftu",
  "Nejashi Mosque",
] as const;

// Photos: temporary open-licence pictures from Wikimedia Commons (credits in docs/brand/photo-credits.md).
export const sampleTours = [
  { id: "harar", days: 2, sample: true, image: harar, position: "50% 40%" },
  { id: "bale", days: 3, sample: true, image: bale, position: "50% 60%" },
  { id: "sofOmar", days: 2, sample: true, image: sofOmar, position: "50% 50%" },
] as const;

// Traveler stories (owner request): an interview with a traveler or pilgrim, uploaded to the agency's YouTube channel
// and listed in the Staff Portal with the traveler's name, trip and a short quote (per language). These three are
// public YouTube interviews from other channels, shown only so the design can be judged with real playback;
// they keep the "Sample" badge.
export type TravelerStory = { id: "one" | "two" | "three"; youtubeId: string; duration: string; sample: boolean };

export const sampleStories: TravelerStory[] = [
  { id: "one", youtubeId: "e7si9qGlgDI", duration: "0:57", sample: true },
  { id: "two", youtubeId: "yVn382JrsnQ", duration: "2:20", sample: true },
  { id: "three", youtubeId: "9VycEaQNCBA", duration: "4:22", sample: true },
];
