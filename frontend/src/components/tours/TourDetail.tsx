import Link from "next/link";
import { ArrowRight, Check, ChevronRight, MapPin, MoonStar, Phone } from "lucide-react";
import { siWhatsapp } from "simple-icons";
import { pickLines, pickText, type Tour } from "@/lib/content";
import { whatsappLink, type Contact } from "@/lib/contact";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { BrandIcon } from "@/components/ui/icons";
import { btn, flipRtl } from "@/components/ui/styles";
import { TourFacts } from "./TourCard";
import { bookHref, durationText } from "./tour-format";
import { TourImage } from "./TourImage";

type Props = { tour: Tour; t: Dictionary["tours"]; common: Dictionary["common"]; locale: Locale; contact: Contact };

const heading = "text-xl font-bold text-navy sm:text-2xl";

/** The facts of the trip and the ways to ask for it: beside the page on wide screens, right under the title on phones. */
function BookingPanel({ tour, t, common, locale, contact }: Props) {
  const d = t.detail;
  const title = pickText(tour.title, locale);
  const facts = [
    { label: d.duration, value: durationText(tour, t, common) },
    { label: d.location, value: pickText(tour.location, locale) },
    { label: d.type, value: pickText(tour.category, locale) },
    { label: d.rating, value: tour.rating === null ? "" : fmt(t.rated, { r: tour.rating.toFixed(1) }) },
  ].filter((fact) => Boolean(fact.value));
  const phone = contact.phones[0];
  return (
    <div className="rounded-xl bg-white ring-1 ring-line lg:sticky lg:top-24">
      <div className="p-5 sm:p-6">
        <h2 className={heading}>{d.plan}</h2>
        <p className="mt-2 text-[0.9375rem] text-ink-muted">{d.planText}</p>
        <Link href={bookHref(locale, title)} className={`${btn("accent", "lg")} mt-4 w-full`}>
          {t.book}
          <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
        </Link>
        <div className="mt-2 flex gap-2">
          {contact.whatsappNumber && (
            <a href={whatsappLink(contact.whatsappNumber, fmt(d.message, { trip: title }))} target="_blank" rel="noopener noreferrer" className={`${btn("outline", "md")} flex-1`}>
              <BrandIcon icon={siWhatsapp} className="size-4 text-[#128C4A]" />
              {d.whatsapp}
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.tel}`} aria-label={`${d.call}: ${phone.display}`} className={`${btn("outline", "md")} ${contact.whatsappNumber ? "px-4" : "flex-1"}`}>
              <Phone className="size-4" aria-hidden="true" />
              <span className={contact.whatsappNumber ? "sr-only" : ""}>{d.call}</span>
            </a>
          )}
        </div>
      </div>
      <dl className="divide-y divide-line border-t border-line px-5 sm:px-6">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-start justify-between gap-4 py-3">
            <dt className="text-sm text-ink-muted">{fact.label}</dt>
            <dd className="text-end text-sm font-semibold text-navy">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-3 rounded-b-xl border-t border-line bg-surface p-5 sm:px-6">
        <MoonStar className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden="true" />
        <p className="text-sm text-ink-muted">
          <span className="block font-semibold text-navy">{d.prayerTitle}</span>
          {d.prayerText}
        </p>
      </div>
    </div>
  );
}

/** One tour package's page: the photo and what the trip is, the booking panel, then the experience, what it includes and why. */
export function TourDetail(props: Props & { pageName: string }) {
  const { tour, t, common, locale, pageName } = props;
  const d = t.detail;
  const title = pickText(tour.title, locale);
  const category = pickText(tour.category, locale);
  const location = pickText(tour.location, locale);
  const details = pickText(tour.details, locale);
  const includes = pickLines(tour.includes, locale);
  const why = pickText(tour.highlight, locale);
  const crumbs = [
    { href: `/${locale}`, label: common.home },
    { href: `/${locale}/tours`, label: pageName },
  ];
  return (
    <article className="page-container pb-14 pt-4 sm:pb-20 sm:pt-6">
      <nav aria-label={common.breadcrumb}>
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
          {crumbs.map((crumb) => (
            <li key={crumb.href} className="flex items-center gap-1.5">
              <Link href={crumb.href} className="hover:text-navy">
                {crumb.label}
              </Link>
              <ChevronRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
            </li>
          ))}
          <li aria-current="page" className="font-semibold text-navy">
            {title}
          </li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-7 sm:mt-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-x-10 lg:gap-y-10">
        <header className="min-w-0">
          <figure className="m-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface sm:aspect-[16/10]">
              <TourImage tour={tour} locale={locale} noPhoto={t.noPhoto} sizes="(min-width: 1024px) 760px, 100vw" eager />
            </div>
            {tour.image && tour.credit && <figcaption className="mt-1.5 text-xs text-ink-muted">{fmt(d.credit, { credit: tour.credit })}</figcaption>}
          </figure>
          {category && <p className="caps mt-5 text-xs font-semibold text-sky-700 sm:mt-7 sm:text-sm">{category}</p>}
          <h1 className="mt-1.5 text-[1.75rem] font-bold leading-tight tracking-tight text-navy sm:text-[2.5rem]">{title}</h1>
          {location && (
            <p className="mt-2 flex items-center gap-1.5 text-ink-muted">
              <MapPin className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
              {location}
            </p>
          )}
          <div className="mt-3">
            <TourFacts tour={tour} t={t} common={common} />
          </div>
          <p className="mt-4 text-lg leading-relaxed text-navy sm:text-xl">{pickText(tour.text, locale)}</p>
        </header>

        <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BookingPanel {...props} />
        </aside>

        <div className="grid min-w-0 content-start gap-9 lg:col-start-1">
          {details && (
            <section aria-labelledby="experience-title">
              <h2 id="experience-title" className={heading}>
                {d.experience}
              </h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-muted">{details}</p>
            </section>
          )}
          {includes.length > 0 && (
            <section aria-labelledby="includes-title">
              <h2 id="includes-title" className={heading}>
                {d.includes}
              </h2>
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {includes.map((line) => (
                  <li key={line} className="flex items-start gap-3 border-t border-line py-3 text-navy">
                    <Check className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {why && (
            <section aria-labelledby="why-title" className="border-s-4 border-sky ps-5">
              <h2 id="why-title" className={heading}>
                {d.why}
              </h2>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-muted">{why}</p>
            </section>
          )}
          {/* On phones the panel is far above by now: one more way to book at the end of the reading. */}
          <Link href={bookHref(locale, title)} className={`${btn("primary", "lg")} w-full sm:w-fit lg:hidden`}>
            {t.book}
            <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
