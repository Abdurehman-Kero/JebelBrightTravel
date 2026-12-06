import { getTours } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { swipeItem, swipeRow } from "@/components/ui/styles";
import { TourCard } from "@/components/tours/TourCard";
import { homeTours } from "@/components/tours/tour-format";
import { OtherPlaces } from "@/components/tours/TourSections";

/**
 * Tours in Ethiopia on the home page: the packages staff marked for it (Website > Tours), swiping sideways on phones and in a
 * three-column grid from md up, then the other places and the way to all journeys.
 */
export async function Tours({ t, common, locale }: { t: Dictionary["tours"]; common: Dictionary["common"]; locale: Locale }) {
  const { tours, places } = await getTours();
  // Nothing to show (no tour yet, or the API is down): the home page leaves the section out.
  if (tours.length === 0 && places.length === 0) return null;
  return (
    <section aria-labelledby="tours-title" className="cv-auto pb-16 sm:pb-24">
      <div className="page-container">
        <SectionHeading id="tours-title" eyebrow={t.eyebrow} title={t.homeTitle} subtitle={t.homeSubtitle} />
        {tours.length > 0 && (
          <ul className={`mt-10 ${swipeRow}`}>
            {homeTours(tours).map((tour) => (
              <li key={tour.id} className={swipeItem}>
                <TourCard tour={tour} t={t} common={common} locale={locale} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8">
          <OtherPlaces places={places} t={t} action={{ href: `/${locale}/tours`, label: t.viewAll }} />
        </div>
      </div>
    </section>
  );
}
