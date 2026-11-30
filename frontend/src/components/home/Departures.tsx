import Link from "next/link";
import { ArrowRight, BedDouble, CalendarDays, CarFront, Clock, MapPin, Plane, Stamp, UserRound, Users, type LucideIcon } from "lucide-react";
import { getDepartures, pickText, type DepartureInclude } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatDate, formatEthiopianDate, formatHijriMonth } from "@/i18n/format";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { KaabaIcon } from "@/components/ui/icons";
import { btn, card, flipRtl } from "@/components/ui/styles";

const includeIcons: Record<DepartureInclude, LucideIcon> = {
  visa: Stamp,
  flights: Plane,
  hotels: BedDouble,
  transport: CarFront,
  guide: UserRound,
};

function Seats({ left, t }: { left: number; t: Dictionary["departures"] }) {
  const [style, label] =
    left === 0
      ? ["bg-surface text-ink-muted", t.full]
      : left < 5
        ? ["bg-warning-50 text-warning", fmt(t.fewSeats, { n: left })]
        : ["bg-success-50 text-success", fmt(t.seatsLeft, { n: left })];
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${style}`}>
      <Users className="size-4" aria-hidden="true" />
      {label}
    </span>
  );
}

// The next three departures, as the Staff Portal's Website > Umrah departures lists them (no list: no section).
// No prices on the website (decision D1): every card leads to "Get the price".
export async function Departures({ t, common, locale }: { t: Dictionary["departures"]; common: Dictionary["common"]; locale: Locale }) {
  const next = (await getDepartures()).slice(0, 3);
  if (next.length === 0) return null;
  const all = (
    <Link href={`/${locale}/umrah`} className="inline-flex items-center gap-1.5 font-semibold text-sky-700 hover:text-navy">
      {t.all}
      <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
    </Link>
  );
  return (
    <section id="departures" aria-labelledby="departures-title" className="cv-auto bg-surface py-14 sm:py-20">
      <div className="page-container">
        <SectionHeading id="departures-title" eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} aside={<div className="hidden md:block">{all}</div>} />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {next.map((d) => {
            const ethiopian = formatEthiopianDate(d.date, locale);
            const level = pickText(d.level, locale);
            return (
              <li key={d.id}>
                <article className={`${card} flex h-full flex-col overflow-hidden`}>
                  <div className="relative h-24 overflow-hidden border-b border-line bg-white">
                    {/* A small letterhead: the owner's corner shapes, exact colors. */}
                    <LetterheadTop className={`absolute end-0 top-0 h-auto w-[78%] ${flipRtl}`} />
                    <span className="absolute bottom-3 start-5 inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-sm font-semibold text-white">
                      <KaabaIcon className="size-4 text-sky" aria-hidden="true" />
                      {d.days !== null ? fmt(common.days, { n: d.days }) : level}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <h3 className="text-xl font-bold text-navy">{level}</h3>
                    <dl className="grid gap-2.5 text-[0.95rem]">
                      <div className="flex gap-2.5">
                        <dt className="mt-0.5"><CalendarDays className="size-4.5 text-sky-700" aria-label={t.departs} /></dt>
                        <dd>
                          <span className="font-semibold text-navy">{formatDate(d.date, locale)}</span>
                          <span className="text-ink-muted"> · {formatHijriMonth(d.date, locale)}</span>
                          {ethiopian && <span className="block text-sm text-ink-muted">{ethiopian}</span>}
                        </dd>
                      </div>
                      {d.days !== null && (
                        <div className="flex gap-2.5">
                          <dt className="mt-0.5"><Clock className="size-4.5 text-sky-700" aria-hidden="true" /></dt>
                          <dd className="text-ink-muted">{fmt(common.days, { n: d.days })}</dd>
                        </div>
                      )}
                      {d.hotelDistanceM !== null && (
                        <div className="flex gap-2.5">
                          <dt className="mt-0.5"><MapPin className="size-4.5 text-sky-700" aria-hidden="true" /></dt>
                          <dd className="text-ink-muted">{fmt(t.hotelDistance, { n: d.hotelDistanceM })}</dd>
                        </div>
                      )}
                    </dl>
                    <Seats left={d.seatsLeft} t={t} />
                    {d.includes.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.includes}</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {d.includes.map((key) => {
                            const Icon = includeIcons[key];
                            return (
                              <li key={key} className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-sm font-medium text-navy">
                                <Icon className="size-3.5 text-sky-700" aria-hidden="true" />
                                {t.include[key]}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                    <Link href={`/${locale}/umrah`} className={`${btn("accent", "md")} mt-auto w-full`}>
                      {t.cta}
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 md:hidden">{all}</div>
      </div>
    </section>
  );
}
