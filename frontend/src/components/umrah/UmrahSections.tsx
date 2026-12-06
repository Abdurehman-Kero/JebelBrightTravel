import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Banknote, CarFront, ChevronDown, CircleCheck, CircleX, FileText, Headset, Plane, Stamp, UserRound, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { ChatLinks } from "@/components/site/ChatLinks";
import { Accent } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { btn, flipRtl } from "@/components/ui/styles";

type U = Dictionary["umrah"];

const includeIcons: Record<keyof U["included"]["items"], LucideIcon> = { visa: Stamp, flights: Plane, hotels: BedDouble, transport: CarFront, guide: UserRound };

const band = "py-14 sm:py-20";

/** What is included (and what is not): five icon cards, then a quiet "not included" list. */
export function Included({ t }: { t: U["included"] }) {
  return (
    <section aria-labelledby="included-title" className={`cv-auto ${band}`}>
      <div className="page-container">
        <SectionHeading id="included-title" title={t.title} subtitle={t.subtitle} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(t.items) as (keyof U["included"]["items"])[]).map((key) => {
            const Icon = includeIcons[key];
            return (
              <li key={key} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
                <span className="grid size-12 place-items-center rounded-full bg-sky-50 text-sky-700">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold text-navy">{t.items[key].title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{t.items[key].text}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 rounded-2xl bg-surface p-5 ring-1 ring-line sm:flex sm:items-start sm:gap-6">
          <p className="flex shrink-0 items-center gap-2 font-bold text-navy">
            <CircleX className="size-5 text-ink-muted" aria-hidden="true" />
            {t.notTitle}
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-ink-muted sm:mt-0">
            {t.not.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Day by day: an accordion (<details>), so the page stays short and needs no JavaScript. The first day is open. */
export function Itinerary({ t }: { t: U["itinerary"] }) {
  return (
    <section aria-labelledby="itinerary-title" className={`cv-auto bg-surface ${band}`}>
      <div className="page-container">
        <SectionHeading id="itinerary-title" title={t.title} subtitle={t.subtitle} />
        <ol className="mx-auto mt-10 grid max-w-3xl gap-3">
          {t.days.map((day, i) => (
            <li key={day.title}>
              <details open={i === 0} className="group rounded-2xl bg-white shadow-card ring-1 ring-line open:ring-sky">
                <summary className="flex min-h-16 items-center gap-4 rounded-2xl px-4 py-3 sm:px-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy font-bold text-white" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="flex-1 font-bold text-navy">{day.title}</span>
                  <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="px-4 pb-5 ps-[4.5rem] text-ink-muted sm:px-5 sm:ps-[5.25rem]">{day.text}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Documents checklist next to the "how price and payment work" note. */
export function DocumentsAndPrice({ docs, price }: { docs: U["documents"]; price: U["price"] }) {
  return (
    <section aria-labelledby="documents-title" className={`cv-auto bg-surface ${band}`}>
      <div className="page-container grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
          <h2 id="documents-title" className="flex items-center gap-3 text-2xl font-bold text-navy">
            <FileText className="size-6 shrink-0 text-sky-700" aria-hidden="true" />
            {/* One box for the whole title: `Accent` returns loose text beside a span, and as direct children of a flex row they would become two items. */}
            <span>
              <Accent text={docs.title} className="text-sky-600" />
            </span>
          </h2>
          <p className="mt-2 text-ink-muted">{docs.subtitle}</p>
          <ul className="mt-5 grid gap-3">
            {docs.items.map((item) => (
              <li key={item} className="flex items-start gap-3 text-navy">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        {/* The price note: everything on the middle line, an icon badge on top, a short sky bar under the title (as on the request pop-up). */}
        <div className="flex flex-col items-center rounded-3xl bg-navy px-6 py-8 text-center text-white sm:px-10 sm:py-10 lg:justify-center">
          <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
            <Banknote className="size-7 text-sky" />
          </span>
          <h2 className="mt-5 max-w-xs text-balance text-2xl font-bold leading-snug sm:max-w-none sm:text-3xl">
            <Accent text={price.title} className="text-sky" />
          </h2>
          <span aria-hidden="true" className="mt-4 h-[3px] w-10 rounded-full bg-sky" />
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-on-navy sm:text-lg">{price.text}</p>
        </div>
      </div>
    </section>
  );
}

/**
 * Closing strip: the three ways to reach the agency, and the request button once more. With `image` (the Umrah page) it is a
 * navy card with the photo fading in on the end side; without, the light card of the other pages.
 */
export function ClosingStrip({ t, common, requestHref, image }: { t: U["cta"]; common: Dictionary["common"]; locale?: Locale; requestHref: string; image?: StaticImageData }) {
  const dark = Boolean(image);
  return (
    <section aria-labelledby="umrah-cta-title" className="cv-auto pb-16 sm:pb-24">
      <div className="page-container">
        <div className={`relative isolate grid gap-6 overflow-hidden rounded-3xl p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12 ${dark ? "bg-navy text-white" : "bg-surface ring-1 ring-line"}`}>
          {image && (
            <div aria-hidden="true" className="absolute inset-y-0 end-0 -z-10 w-full lg:w-3/5">
              <Image src={image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-35" />
              <div className={`absolute inset-0 bg-[linear-gradient(90deg,var(--color-navy)_0%,rgb(31_47_99/0.6)_45%,rgb(31_47_99/0.25)_100%)] ${flipRtl}`} />
            </div>
          )}
          <div>
            <h2 id="umrah-cta-title" className={`flex items-center gap-3 text-2xl font-bold sm:text-3xl ${dark ? "text-white" : "text-navy"}`}>
              <Headset className={`size-7 shrink-0 ${dark ? "text-sky" : "text-sky-700"}`} aria-hidden="true" />
              {t.title}
            </h2>
            <p className={`mt-3 text-lg ${dark ? "text-on-navy" : "text-ink-muted"}`}>{t.text}</p>
            <Link href={requestHref} className={`${btn(dark ? "accent" : "primary", "lg")} mt-6 rounded-full`}>
              {common.getPrice}
              <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-2xl bg-white p-2 shadow-card ring-1 ring-line">
            <ChatLinks t={common} withCall />
          </div>
        </div>
      </div>
    </section>
  );
}
