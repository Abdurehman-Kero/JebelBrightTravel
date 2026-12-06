import Link from "next/link";
import { ArrowRight, Clock, MapPin, Star } from "lucide-react";
import { pickText, type Tour } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { flipRtl } from "@/components/ui/styles";
import { bookHref, durationText, tourHref } from "./tour-format";
import { TourImage } from "./TourImage";

type Words = { t: Dictionary["tours"]; common: Dictionary["common"]; locale: Locale };

/** Length and rating on one line; a tour shows only what it has. */
export function TourFacts({ tour, t, common, light = false }: { tour: Tour; light?: boolean } & Omit<Words, "locale">) {
  const duration = durationText(tour, t, common);
  const icon = `size-3.5 shrink-0 sm:size-4 ${light ? "text-sky-300" : "text-sky-700"}`;
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm ${light ? "text-white/85" : "text-ink-muted"}`}>
      {duration && (
        <span className="inline-flex items-center gap-1.5">
          <Clock className={icon} aria-hidden="true" />
          {duration}
        </span>
      )}
      {tour.rating !== null && (
        <span className="inline-flex items-center gap-1.5">
          <Star className={`${icon} fill-current`} aria-hidden="true" />
          <span aria-hidden="true">{tour.rating.toFixed(1)}</span>
          <span className="sr-only">{fmt(t.rated, { r: tour.rating.toFixed(1) })}</span>
        </span>
      )}
    </p>
  );
}

/**
 * One tour package. The whole card opens its page (the title's link covers it); "Book now" goes straight to the request form.
 * With `layout="list"` it is a compact row on phones, so many packages can be compared on one screen, and a card from sm up.
 */
export function TourCard({ tour, t, common, locale, layout = "tile" }: { tour: Tour; layout?: "list" | "tile" } & Words) {
  const title = pickText(tour.title, locale);
  const location = pickText(tour.location, locale);
  const category = pickText(tour.category, locale);
  const list = layout === "list";
  return (
    <article className={`group relative flex h-full overflow-hidden rounded-xl bg-white ring-1 ring-line transition-shadow hover:shadow-card hover:ring-sky ${list ? "sm:flex-col" : "flex-col"}`}>
      <div className={`relative overflow-hidden bg-surface ${list ? "w-28 shrink-0 sm:aspect-[4/3] sm:w-full" : "aspect-[4/3] w-full"}`}>
        <TourImage tour={tour} locale={locale} noPhoto={t.noPhoto} sizes={list ? "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 112px" : "(min-width: 1024px) 400px, (min-width: 768px) 33vw, 84vw"} />
      </div>
      <div className={`flex min-w-0 flex-1 flex-col ${list ? "p-3.5 sm:p-5" : "p-5"}`}>
        {category && <p className="caps text-[0.6875rem] font-semibold text-sky-700 sm:text-xs">{category}</p>}
        <h3 className="mt-1 text-base font-bold leading-snug text-navy sm:mt-1.5 sm:text-lg">
          <Link href={tourHref(locale, tour.slug)} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        {location && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted sm:text-sm">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {location}
          </p>
        )}
        <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-ink-muted sm:mt-2.5 sm:text-[0.9375rem]">{pickText(tour.text, locale)}</p>
        <div className="mt-auto pt-2.5 sm:pt-4">
          <TourFacts tour={tour} t={t} common={common} />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:mt-4 sm:border-t sm:border-line sm:pt-4">
            <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-sky-700 group-hover:text-navy sm:text-sm">
              {t.view}
              <ArrowRight className={`size-4 ${flipRtl}`} />
            </span>
            <Link href={bookHref(locale, title)} className="relative z-10 inline-flex min-h-9 shrink-0 items-center rounded-lg bg-navy px-3 text-xs font-semibold text-white transition-colors hover:bg-navy-800 sm:min-h-10 sm:px-4 sm:text-sm">
              {t.book}
              <span className="sr-only">: {title}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The first package, shown large with its words on the photo. */
export function TourFeature({ tour, t, common, locale }: { tour: Tour } & Words) {
  const title = pickText(tour.title, locale);
  const place = [pickText(tour.category, locale), pickText(tour.location, locale)].filter(Boolean);
  return (
    <article className="group relative flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-xl bg-navy-950 text-white sm:min-h-[26rem]">
      <TourImage tour={tour} locale={locale} noPhoto={t.noPhoto} sizes="(min-width: 1024px) 800px, 100vw" eager />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(16_26_58/0)_25%,rgb(16_26_58/0.55)_52%,rgb(16_26_58/0.94)_100%)]" />
      <div className="relative p-5 sm:p-7">
        {place.length > 0 && <p className="caps text-[0.6875rem] font-semibold text-sky-300 sm:text-xs">{place.join(" · ")}</p>}
        <h3 className="mt-1.5 text-xl font-bold leading-tight sm:text-3xl">
          <Link href={tourHref(locale, tour.slug)} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 max-w-xl text-sm text-white/80 sm:text-base">{pickText(tour.text, locale)}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:mt-4">
          <TourFacts tour={tour} t={t} common={common} light />
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-semibold">
              {t.view}
              <ArrowRight className={`size-4 ${flipRtl}`} />
            </span>
            <Link href={bookHref(locale, title)} className="relative z-10 inline-flex min-h-10 items-center rounded-lg bg-sky px-4 text-sm font-semibold text-navy transition-colors hover:bg-sky-300">
              {t.book}
              <span className="sr-only">: {title}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
