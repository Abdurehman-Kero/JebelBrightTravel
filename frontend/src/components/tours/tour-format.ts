import type { Tour, TourTheme } from "@/lib/content";
import { tourThemes } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";

// How a tour package is put into words and links, used by its card, its page and the home page.

/** "Full day", "2 days / 1 night", "4 days / 3 nights", or the days alone; null when no length is given. */
export function durationText(tour: Pick<Tour, "days" | "nights">, t: Dictionary["tours"], common: Dictionary["common"]): string | null {
  const { days, nights } = tour;
  if (days === null) return null;
  if (days === 1 && !nights) return t.fullDay;
  if (nights === 1) return fmt(t.daysOneNight, { d: days });
  if (nights) return fmt(t.daysNights, { d: days, n: nights });
  return fmt(common.days, { n: days });
}

export const tourPath = (slug: string) => `/tours/${slug}`;
export const tourHref = (locale: Locale, slug: string) => `/${locale}${tourPath(slug)}`;
/** The request form, already asking about this trip. */
export const bookHref = (locale: Locale, title: string) => `/${locale}/request?service=tours&details=${encodeURIComponent(title)}`;

/** The filter chips: each group that has at least one tour, with how many, in the fixed order. */
export function themeCounts(tours: readonly Pick<Tour, "theme">[]): { theme: TourTheme; count: number }[] {
  return tourThemes.map((theme) => ({ theme, count: tours.filter((tour) => tour.theme === theme).length })).filter((entry) => entry.count > 0);
}

/** The home page's tours: those staff marked for it, or the first ones when none is marked. */
export function homeTours<T extends Pick<Tour, "featured">>(tours: readonly T[], max = 6): T[] {
  const marked = tours.filter((tour) => tour.featured);
  return marked.length > 0 ? marked.slice(0, max) : tours.slice(0, 3);
}

/** Other journeys to offer on a tour's page: the same group first, then the ones that follow it in the list. */
export function relatedTours<T extends Pick<Tour, "slug" | "theme">>(tours: readonly T[], current: T, count = 3): T[] {
  const at = tours.findIndex((tour) => tour.slug === current.slug);
  const others = [...tours.slice(at + 1), ...tours.slice(0, Math.max(at, 0))].filter((tour) => tour.slug !== current.slug);
  const alike = others.filter((tour) => current.theme !== null && tour.theme === current.theme);
  return [...alike, ...others.filter((tour) => !alike.includes(tour))].slice(0, count);
}

/** The longest trip in days, for "from day trips to 4-day expeditions"; 0 when no tour gives its length. */
export const longestTrip = (tours: readonly Pick<Tour, "days">[]) => Math.max(0, ...tours.map((tour) => tour.days ?? 0));
