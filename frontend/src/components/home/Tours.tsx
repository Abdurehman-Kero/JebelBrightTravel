import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { getTours, pickText } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { plain } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { btn, flipRtl, swipeItem, swipeRow } from "@/components/ui/styles";

/**
 * Tours in Ethiopia: one large photo card per trip, in the same light style as the sections around it. The tours, their
 * photos and the other places come from the Staff Portal (Website > Tours). Cards swipe sideways on phones and form a three-column grid from md up. Under them, the other places on the
 * owner's list show as pills, with a button to the full tours page. With `page`, it is the body of that page: the hero
 * already carries the title, so the heading is only for screen readers and the "view all" button is left out.
 */
export async function Tours({ t, common, locale, page = false }: { t: Dictionary["tours"]; common: Dictionary["common"]; locale: Locale; page?: boolean }) {
  const { tours, places } = await getTours();
  // Nothing to show (no tour has a photo yet, or the API is down): the home page leaves the section out; the tours page keeps its own texts.
  if (tours.length === 0 && places.length === 0 && !page) return null;
  return (
    <section aria-labelledby="tours-title" className={`cv-auto pb-16 sm:pb-24 ${page ? "pt-14 sm:pt-20" : ""}`}>
      <div className="page-container">
        {page ? (
          <h2 id="tours-title" className="sr-only">
            {plain(t.title)}
          </h2>
        ) : (
          <SectionHeading id="tours-title" eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        )}
        {tours.length > 0 && (
          <ul className={`${page ? "" : "mt-10"} ${swipeRow}`}>
            {tours.map((tour) => (
              <li key={tour.id} className={swipeItem}>
                <Link
                  // On the tours page itself a card asks about that trip; on the home page it opens the tours page.
                  href={page ? `/${locale}/request?service=tours&details=${encodeURIComponent(pickText(tour.title, locale))}` : `/${locale}/tours`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-pop hover:ring-sky"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                    <Image
                      src={tour.image}
                      alt=""
                      sizes="(min-width: 1024px) 400px, (min-width: 768px) 33vw, 84vw"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      style={{ objectPosition: tour.position }}
                    />
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/45 to-transparent" />
                    {tour.days !== null && (
                      <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold text-navy shadow-card">
                        <Clock className="size-4 text-sky-700" aria-hidden="true" />
                        {fmt(common.days, { n: tour.days })}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-xl font-bold text-navy">{pickText(tour.title, locale)}</h3>
                    <p className="mt-1.5 text-ink-muted">{pickText(tour.text, locale)}</p>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-5 font-semibold text-sky-700 group-hover:text-navy">
                      {t.cta}
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700 transition-colors group-hover:bg-sky group-hover:text-navy">
                        <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {(places.length > 0 || !page) && (
          <div id="places" className="mt-8 flex flex-col gap-6 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            {places.length > 0 && (
              <div>
                <p className="caps text-xs font-semibold text-sky-700 sm:text-sm">{t.more}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {places.map((place) => (
                    <li key={place} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-navy ring-1 ring-line">
                      <MapPin className="size-3.5 shrink-0 text-sky-700" aria-hidden="true" />
                      <span dir="ltr">{place}</span>
                    </li>
                  ))}
                  <li className="inline-flex items-center px-2 py-1.5 text-sm font-medium text-ink-muted">{t.andMore}…</li>
                </ul>
              </div>
            )}
            {!page && (
              <Link href={`/${locale}/tours`} className={`${btn("primary", "lg")} shrink-0 whitespace-nowrap rounded-full`}>
                {t.viewAll}
                <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
