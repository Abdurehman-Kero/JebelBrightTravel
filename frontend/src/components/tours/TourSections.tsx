import Link from "next/link";
import { ArrowRight, Headset, MapPin, MoonStar, Users } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { btn, flipRtl } from "@/components/ui/styles";

/** The places on the owner's list that have no package yet, and the way to ask for them (or anywhere else). */
export function OtherPlaces({ places, t, title, text, action }: { places: string[]; t: Dictionary["tours"]; title?: string; text?: string; action: { href: string; label: string } }) {
  return (
    <div id="places" className="flex scroll-mt-24 flex-col gap-6 rounded-xl bg-surface p-5 ring-1 ring-line sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
      <div>
        {title && <h2 className="text-xl font-bold text-navy sm:text-2xl">{title}</h2>}
        {text && <p className="mt-1.5 text-ink-muted">{text}</p>}
        {places.length > 0 && (
          <>
            <p className={`caps text-xs font-semibold text-sky-700 ${title ? "mt-5" : ""}`}>{t.more}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {places.map((place) => (
                <li key={place} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm text-navy ring-1 ring-line">
                  <MapPin className="size-3.5 shrink-0 text-sky-700" aria-hidden="true" />
                  <span dir="ltr">{place}</span>
                </li>
              ))}
              <li className="inline-flex items-center px-1 py-1.5 text-sm text-ink-muted">{t.andMore}…</li>
            </ul>
          </>
        )}
      </div>
      <Link href={action.href} className={`${btn("primary", "lg")} shrink-0 whitespace-nowrap`}>
        {action.label}
        <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
      </Link>
    </div>
  );
}

/** What the agency's halal tourism means when planning a trip: offers to arrange, never a promise about every destination. */
export function HalalWay({ t }: { t: Dictionary["tours"]["halal"] }) {
  const icons = [MoonStar, Users, Headset];
  return (
    <section aria-labelledby="halal-title" className="cv-auto bg-surface py-14 sm:py-20">
      <div className="page-container">
        <SectionHeading id="halal-title" title={t.title} />
        <ul className="mt-8 grid gap-6 sm:mt-10 md:grid-cols-3 md:gap-10">
          {t.items.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={item.title} className="flex gap-4 border-t border-line pt-5">
                <Icon className="mt-0.5 size-6 shrink-0 text-sky-700" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="font-bold text-navy sm:text-lg">{item.title}</h3>
                  <p className="mt-1 text-[0.9375rem] text-ink-muted">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
