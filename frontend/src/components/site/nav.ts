import type { Dictionary } from "@/i18n/dictionaries/en";

// Main menu. Paths are the final site map (docs/plan/03-website.md); pages are built milestone by milestone.
export const mainNav: { key: keyof Dictionary["nav"]; path: string }[] = [
  { key: "umrah", path: "umrah" },
  { key: "hajj", path: "hajj" },
  { key: "flights", path: "flights" },
  { key: "visas", path: "visas" },
  { key: "tours", path: "tours" },
  { key: "hotelsTransport", path: "hotels" },
  { key: "gallery", path: "gallery" },
  { key: "about", path: "about" },
  { key: "contact", path: "contact" },
];
