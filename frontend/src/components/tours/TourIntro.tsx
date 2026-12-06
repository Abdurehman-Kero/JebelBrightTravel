import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Tour } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { breadcrumbJsonLd, jsonLdText } from "@/lib/seo";
import { Accent } from "@/components/ui/Accent";
import { flipRtl } from "@/components/ui/styles";
import { longestTrip } from "./tour-format";
import { TourImage } from "./TourImage";

/**
 * The top of the Tours page: short, so the packages start on the first screen. On wide screens three of the places sit beside
 * the words.
 */
export function TourIntro({ tours, t, common, pageName, locale }: { tours: Tour[]; t: Dictionary["tours"]; common: Dictionary["common"]; pageName: string; locale: Locale }) {
  // Not the first tour: it is the large card right below.
  const photos = tours.slice(1).filter((tour) => tour.featured && tour.image).slice(0, 3);
  const longest = longestTrip(tours);
  return (
    <section aria-labelledby="tours-title" className="bg-navy-950 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(breadcrumbJsonLd(locale, common.home, pageName)) }} />
      <div className={`page-container grid gap-10 py-6 sm:py-12 lg:items-center lg:py-14 ${photos.length === 3 ? "lg:grid-cols-[1.1fr_0.9fr] lg:gap-14" : ""}`}>
        <div className="max-w-2xl">
          <nav aria-label={common.breadcrumb}>
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/70">
              <li>
                <Link href={`/${locale}`} className="hover:text-white">
                  {common.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className={`size-4 ${flipRtl}`} />
              </li>
              <li aria-current="page" className="font-semibold text-white">
                {pageName}
              </li>
            </ol>
          </nav>
          <p className="caps mt-4 flex items-center gap-3 text-xs font-semibold text-sky-300 sm:mt-8 sm:text-sm">
            <span aria-hidden="true" className="h-[3px] w-8 rounded-full bg-sky" />
            {t.eyebrow}
          </p>
          <h1 id="tours-title" className="mt-3 text-[1.875rem] font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.25rem]">
            <Accent text={t.title} className="text-sky-300" />
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/75 sm:mt-5 sm:text-lg">{t.subtitle}</p>
          {tours.length > 0 && (
            <ul className="mt-6 hidden flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-white sm:flex">
              <li>{fmt(t.count, { n: tours.length })}</li>
              {longest > 1 && <li className="border-s border-white/25 ps-5">{fmt(t.range, { n: longest })}</li>}
            </ul>
          )}
        </div>
        {photos.length === 3 && (
          <div className="hidden h-[23rem] grid-cols-2 grid-rows-2 gap-3 lg:grid">
            {photos.map((tour, i) => (
              <div key={tour.id} className={`relative overflow-hidden rounded-xl ${i === 0 ? "row-span-2" : ""}`}>
                <TourImage tour={tour} locale={locale} noPhoto={t.noPhoto} sizes="(min-width: 1024px) 280px, 1px" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
