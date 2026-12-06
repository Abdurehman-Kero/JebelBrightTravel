import Link from "next/link";
import { ArrowRight, Bed, BedDouble, Box, Briefcase, CarFront, ChevronRight, Languages, MoonStar, Plane, ShieldCheck } from "lucide-react";
import { homeHeroPhotos, SLIDE_MS } from "@/content/hero-slides";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Accent } from "@/components/ui/Accent";
import { flipRtl } from "@/components/ui/styles";
import { HeroPhotos } from "./HeroPhotos";
import { shade } from "./hero-styles";

/*
 * Hero type system (Poppins; only weights 400, 600 and 700 are loaded, so every weight here is a real one):
 *   eyebrow 600, small spaced capitals in light sky: the company's identity, in a thin outlined pill from sm (a short sky bar
 *   before it on phones, like the site's section eyebrows);
 *   headline 700 white, two short sentences on two lines, the accented word in sky;
 *   lead 600 white, one size step above the description, which is 400 at 75 % white (the contrast is the hierarchy);
 *   buttons: the main one solid sky with navy text (the brand's rule for sky buttons), the second a white underlined link;
 *   values: 400, each with a sky icon, separated by thin lines from sm.
 * Phones (owner design, December 2026) keep it short: a sky bar, the headline, the company's identity as one light line,
 * one white button, and outlined shortcuts to the main services at the bottom; the lead, description, second link and
 * values are for wider screens.
 * The text does not move: only the photos behind it change (HeroPhotos).
 */

/**
 * First impression: who Jebel Bright is (Ethiopia's first halal tourism company) and what travelling with it means, over
 * photos of Makkah, Madinah and Ethiopia. Two ways on: the services right below, or a trip request.
 * Everything here is rendered on the server; only the photos run in the browser.
 */
export function Hero({ t, locale }: { t: Dictionary; locale: Locale }) {
  const h = t.hero;
  const values = [
    { icon: BedDouble, label: h.values.stays },
    { icon: MoonStar, label: h.values.prayer },
    { icon: Languages, label: h.values.guides },
  ];
  const icon = "size-4 shrink-0";
  const shortcuts = [
    { href: `/${locale}/umrah`, label: t.nav.umrah, icon: <Bed className={icon} /> },
    { href: `/${locale}/visas`, label: t.services.items.visas.title, icon: <Box className={icon} /> },
    { href: `/${locale}/flights`, label: t.services.items.flights.title, icon: <Plane className={icon} /> },
    { href: `/${locale}/hajj`, label: t.nav.hajj, icon: <Briefcase className={icon} /> },
    { href: `/${locale}/hotels#transport`, label: t.services.items.transport.title, icon: <CarFront className={icon} /> },
  ];

  return (
    <section aria-labelledby="hero-title" className="hero-top relative isolate overflow-hidden bg-navy-950 text-white">
      <HeroPhotos photos={homeHeroPhotos} slideMs={SLIDE_MS} />

      {/* Below lg the floating buttons sit over the bottom of the screen: the bottom padding keeps the content above them. */}
      <div className="hero-inner page-container relative flex min-h-[calc(100svh-var(--header-h))] flex-col justify-between pb-[calc(var(--action-bar-h)+4.5rem)] pt-8 sm:justify-center sm:pb-[calc(var(--action-bar-h)+4rem)] sm:pt-12 lg:min-h-[min(calc(100svh-var(--header-h)),56rem)] lg:pb-24 lg:pt-14">
        <div className="max-sm:mt-[clamp(0.5rem,11svh,6rem)] max-sm:ps-2 sm:max-w-[40rem] lg:max-w-[52rem]">
          <span aria-hidden="true" className="mb-3.5 block h-[3px] w-11 rounded-full bg-sky sm:hidden" />
          <p className={`caps hidden items-center gap-2.5 rounded-full border border-sky/45 bg-navy-950/40 py-2 ps-3.5 pe-4.5 text-[0.8125rem] font-semibold text-sky-300 sm:inline-flex ${shade}`}>
            <ShieldCheck className="hidden size-4.5 shrink-0 text-sky sm:block" aria-hidden="true" />
            {h.eyebrow}
          </p>

          <h1 id="hero-title" className={`text-[clamp(1.75rem,8.2vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em] sm:mt-7 sm:text-[clamp(2.75rem,6.4vw,3.75rem)] lg:text-[clamp(3.25rem,4.45vw,4.6rem)] lg:leading-[1.06] lg:tracking-[-0.03em] ${shade}`}>
            <span className="block">
              <Accent text={h.title} className="text-sky sm:text-sky-300" />
            </span>
            <span className="block">{h.titleSecond}</span>
          </h1>

          {/* Phones: the company's identity is the one line under the headline. */}
          <p className={`mt-3 max-w-[17rem] text-base leading-[1.45] text-white/80 sm:hidden ${shade}`}>{h.eyebrow}</p>
          <p className={`mt-6 hidden text-xl font-semibold leading-snug sm:block lg:text-[1.375rem] ${shade}`}>{h.lead}</p>
          <p className={`mt-2.5 hidden max-w-[34rem] text-lg leading-relaxed text-white/75 sm:block ${shade}`}>{h.subtitle}</p>

          <a
            href="#services"
            className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-white ps-7 pe-5 text-[0.9rem] font-semibold text-navy shadow-pop sm:hidden"
          >
            {h.primary}
            <ChevronRight className={`size-4.5 shrink-0 text-sky-700 ${flipRtl}`} aria-hidden="true" />
          </a>
          <div className="mt-9 hidden flex-wrap items-center gap-x-7 gap-y-4 sm:flex">
            <a
              href="#services"
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-sky ps-6 pe-5 text-[0.95rem] font-semibold text-navy shadow-pop transition-colors hover:bg-sky-300 sm:min-h-14 sm:ps-7 sm:pe-6 sm:text-base"
            >
              {h.primary}
              <ArrowRight className={`size-5 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${flipRtl}`} aria-hidden="true" />
            </a>
            <Link
              href={`/${locale}/request`}
              className={`group inline-flex items-center gap-2 border-b-2 border-white/60 pb-1 text-[0.95rem] font-semibold text-white transition-colors hover:border-sky hover:text-sky-300 sm:text-base ${shade}`}
            >
              {h.secondary}
              <ArrowRight className={`size-4.5 shrink-0 ${flipRtl}`} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Phones: outlined shortcuts to the main services at the bottom of the first screen. */}
        <ul className="mt-6 flex max-w-[21rem] flex-wrap gap-1.5 sm:hidden">
          {shortcuts.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="inline-flex min-h-8.5 items-center gap-1.5 rounded-full border border-white/30 bg-navy-950/30 ps-3 pe-3.5 text-xs font-medium text-white transition-colors hover:border-sky"
              >
                <span aria-hidden="true">{s.icon}</span>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* What makes the trips different, in a few words each, under the buttons (wider screens). */}
        <ul className="mt-11 hidden flex-wrap items-center gap-y-3 sm:flex">
          {values.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-[0.9375rem] leading-snug text-white/85 not-first:ms-6 not-first:border-s not-first:border-white/25 not-first:ps-6 ${shade}`}
            >
              <Icon className="size-5 shrink-0 text-sky-300" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
