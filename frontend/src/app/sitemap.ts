import type { MetadataRoute } from "next";
import { agency } from "@/content/agency";
import { locales } from "@/i18n/config";

// One entry per language and page, each listing its translations (hreflang). Grows as pages are built.
// The tracking page and the placeholder legal pages are left out on purpose (they are not search content).
const pages = ["", "/umrah", "/hajj", "/flights", "/visas", "/hotels", "/tours", "/gallery", "/about", "/faq", "/contact", "/request"];

export default function sitemap(): MetadataRoute.Sitemap {
  // The pages are rebuilt with every deployment, so "now" (the build) is the last time they changed.
  const lastModified = new Date();
  return pages.flatMap((path) => {
    const languages = Object.fromEntries(locales.map((l) => [l, `${agency.url}/${l}${path}`]));
    return locales.map((l) => ({ url: `${agency.url}/${l}${path}`, lastModified, alternates: { languages } }));
  });
}
