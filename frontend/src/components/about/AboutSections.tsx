import Link from "next/link";
import { ArrowRight, BedDouble, Eye, Mountain, Plane, Quote, Stamp, Target, Tent, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { AboutPictures } from "@/components/home/About";
import { KaabaIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { flipRtl } from "@/components/ui/styles";

const band = "py-14 sm:py-20";

/** Our story: the heading and the text on the start side, the owner's two pictures on the end side. */
export function Story({ title, text, flagAlt, pilgrimAlt }: { title: string; text: string; flagAlt: string; pilgrimAlt: string }) {
  return (
    <section id="story" aria-labelledby="story-title" className={`cv-auto ${band}`}>
      <div className="page-container grid items-center gap-10 md:grid-cols-[1fr_20rem] md:gap-12 lg:grid-cols-[1fr_26rem]">
        <div className="max-w-xl">
          <SectionHeading id="story-title" title={title} />
          <p className="mt-6 text-lg leading-relaxed text-ink-muted">{text}</p>
        </div>
        <AboutPictures flagAlt={flagAlt} pilgrimAlt={pilgrimAlt} tone="white" />
      </div>
    </section>
  );
}

/** Mission and vision, from the agency's brochure, as two plain cards. */
export function MissionVision({ t }: { t: Dictionary["aboutPage"] }) {
  const cards: { Icon: LucideIcon; title: string; text: string }[] = [
    { Icon: Target, title: t.missionTitle, text: t.mission },
    { Icon: Eye, title: t.visionTitle, text: t.vision },
  ];
  return (
    <section aria-label={`${t.missionTitle} / ${t.visionTitle}`} className={`cv-auto bg-surface ${band}`}>
      <div className="page-container grid gap-5 md:grid-cols-2 md:gap-6">
        {cards.map(({ Icon, title, text }) => (
          <div key={title} className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
            <span className="grid size-12 place-items-center rounded-xl bg-navy text-sky">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-navy">{title}</h2>
            <p className="mt-2 text-lg leading-relaxed text-ink-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const offers: { key: "umrah" | "hajj" | "flights" | "visas" | "tours" | "hotels"; path: string; Icon: LucideIcon | typeof KaabaIcon }[] = [
  { key: "umrah", path: "umrah", Icon: KaabaIcon },
  { key: "hajj", path: "hajj", Icon: Tent },
  { key: "flights", path: "flights", Icon: Plane },
  { key: "visas", path: "visas", Icon: Stamp },
  { key: "tours", path: "tours", Icon: Mountain },
  { key: "hotels", path: "hotels", Icon: BedDouble },
];

/** What we do: every service as a card that opens its page. */
export function WhatWeDo({ t, locale }: { t: Dictionary; locale: Locale }) {
  const a = t.aboutPage;
  return (
    <section aria-labelledby="what-title" className={`cv-auto ${band}`}>
      <div className="page-container">
        <SectionHeading id="what-title" title={a.servicesTitle} subtitle={a.servicesSubtitle} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map(({ key, path, Icon }) => (
            <li key={key}>
              <Link
                href={`/${locale}/${path}`}
                className="group flex h-full items-start gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-pop hover:ring-sky"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700 transition-colors group-hover:bg-sky group-hover:text-navy">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold text-navy">{key === "hotels" ? t.nav.hotelsTransport : t.services.items[key].title}</span>
                  <span className="mt-0.5 block text-ink-muted">{t.services.items[key].text}</span>
                </span>
                <ArrowRight className={`mt-1 size-5 shrink-0 text-ink-muted transition-colors group-hover:text-navy ${flipRtl}`} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The quote from the agency's brochure, on a navy panel in the business-card style. */
export function QuoteBand({ quote, by }: { quote: string; by: string }) {
  return (
    <section className="cv-auto pb-16 sm:pb-24">
      <div className="page-container">
        <figure className="relative overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center text-white sm:px-14 sm:py-16">
          <div aria-hidden="true" className="dots absolute inset-0 opacity-40" />
          <div aria-hidden="true" className={`absolute inset-y-0 end-0 hidden w-[30%] md:block ${flipRtl}`}>
            <div className="absolute inset-0 bg-sky/80 [clip-path:polygon(45%_0,100%_0,100%_100%,10%_100%)]" />
            <div className="absolute inset-0 bg-sky-600 [clip-path:polygon(72%_0,100%_0,100%_100%,48%_100%)]" />
          </div>
          <div className="relative">
            <Quote className={`mx-auto size-10 fill-sky/25 text-sky ${flipRtl}`} aria-hidden="true" />
            <blockquote className="mx-auto mt-5 max-w-3xl text-2xl font-semibold leading-snug sm:text-4xl sm:leading-tight">{quote}</blockquote>
            <figcaption className="mt-7 inline-flex items-center gap-3 text-on-navy">
              <span aria-hidden="true" className="h-1 w-10 rounded-full bg-sky" />
              {by}
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
