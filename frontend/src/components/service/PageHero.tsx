import Image from "next/image";
import Link from "next/link";
import type { StaticImageData } from "next/image";
import { ArrowDown, CalendarDays, ChevronRight, Users, type LucideIcon } from "lucide-react";
import { heroSlides, type HeroSlideId } from "@/content/hero-slides";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { Accent } from "@/components/ui/Accent";
import { btn, flipRtl } from "@/components/ui/styles";
import { breadcrumbJsonLd, jsonLdText } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

const SLIDE_SECONDS = 5;

export type HeroPhoto = { id: string; image: StaticImageData; position: string };

/** The Makkah and Madinah photos of the home hero, by service id (see content/hero-slides.ts). */
export const heroPhotos = (ids: readonly HeroSlideId[]): HeroPhoto[] => ids.map((id) => heroSlides.find((s) => s.id === id)!);
const shade = "[text-shadow:0_2px_16px_rgb(10_16_38/0.55)]";

type Props = {
  eyebrow: string;
  /** May contain *accent* markers. */
  title: string;
  subtitle: string;
  common: Dictionary["common"];
  /** This page's name in the breadcrumb (usually its menu name). */
  pageName: string;
  locale: Locale;
  primary: { href: string; label: string };
  /** Usually an anchor further down this page. */
  secondary: { href: string; label: string };
  /** Three or four photos, in the order they crossfade; the first is the largest thing on the first screen. */
  slides: readonly HeroPhoto[];
};

/**
 * The hero every inner page uses (Umrah, Hajj, Flights, Visas...): a breadcrumb, the title and two clear buttons at the
 * bottom-left of a photo that crossfades into the next every few seconds. It is shorter than the home hero on purpose, so the first real content
 * starts to show on the first screen. It sits below the solid white header, which marks the current menu item. The
 * motion is CSS only (no timer, no scroll code); with reduced motion the first photo stays. The crossfade timing in
 * globals.css (.umrah-slide) is written for three or four photos.
 */
export function PageHero({ eyebrow, title, subtitle, common, pageName, locale, primary, secondary, slides }: Props) {
  const cycle = slides.length * SLIDE_SECONDS;
  const fade = 0.05 * cycle;

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(breadcrumbJsonLd(locale, common.home, pageName)) }} />
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-0 isolate">
          {slides.map((s, i) => (
            <div
              key={s.id}
              data-n={slides.length}
              className="umrah-slide absolute inset-0"
              // The first slide starts already visible; each next one starts one slide-length later.
              style={{ ["--cycle" as string]: `${cycle}s`, animationDelay: `${i * SLIDE_SECONDS - fade}s` }}
            >
              <Image
                src={s.image}
                alt=""
                fill
                sizes="100vw"
                placeholder={i === 0 ? "blur" : "empty"}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "low"}
                className="object-cover"
                style={{ objectPosition: s.position }}
              />
            </div>
          ))}
        </div>
        {/* Shade: stronger toward the bottom-left, where the text is, and clear toward the top-right. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(16_26_58/0.25)_0%,rgb(16_26_58/0.35)_40%,rgb(16_26_58/0.85)_100%)]" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(16_26_58/0.7)_0%,rgb(16_26_58/0.3)_50%,rgb(16_26_58/0)_80%)] lg:block rtl:-scale-x-100" />
      </div>

      <div className="page-container relative flex min-h-[26rem] flex-col justify-end pb-20 pt-10 sm:min-h-[30rem] sm:pb-24 lg:min-h-[min(66svh,36rem)] lg:pb-28">
        <nav aria-label={common.breadcrumb}>
          <ol className={`flex items-center gap-2 text-sm text-white/85 ${shade}`}>
            <li>
              <Link href={`/${locale}`} className="underline-offset-4 hover:text-white hover:underline">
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

        <p className="caps mt-5 inline-flex w-fit items-center gap-2.5 rounded-full bg-navy-950/40 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 sm:text-sm">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-sky shadow-[0_0_0_4px_rgb(22_170_218/0.28)]" />
          {eyebrow}
        </p>
        <h1 className={`mt-5 max-w-3xl text-[clamp(2.2rem,8vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.025em] ${shade}`}>
          <Accent text={title} className="text-sky" />
        </h1>
        <p className={`mt-4 max-w-xl text-lg font-normal leading-relaxed text-white/90 sm:text-xl ${shade}`}>{subtitle}</p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={primary.href} className={`${btn("accent", "lg")} rounded-full`}>
            {primary.label}
          </Link>
          <a href={secondary.href} className={`${btn("outline", "lg")} rounded-full`}>
            {secondary.label}
            <ArrowDown className="size-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

type BarProps = {
  /** Short reasons to trust the agency, each with an icon. */
  items: { Icon: LucideIcon; text: string }[];
  sampleLabel: string;
  /** Optional next departure (Umrah): all text prepared on the server. */
  next?: { level: string; date: string; seats: string; departsLabel: string } | null;
};

/** A floating strip that overlaps the bottom of the hero: reasons to trust us, and optionally the next departure. */
export function TrustBar({ items, sampleLabel, next }: BarProps) {
  return (
    <div className="page-container relative z-10 -mt-12 sm:-mt-14">
      <div className="grid gap-4 rounded-3xl bg-white p-4 shadow-pop ring-1 ring-line sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-3 lg:flex lg:gap-8">
          {items.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-semibold text-navy sm:text-base">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        {next && (
          <a href="#plan" className="group flex items-center justify-between gap-4 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line transition-colors hover:ring-sky lg:min-w-[21rem]">
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="caps text-xs font-semibold text-sky-700">{next.departsLabel}</span>
                <SampleBadge label={sampleLabel} />
              </span>
              <span className="mt-1 block font-bold text-navy">
                {next.level} · {next.date}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-muted">
                <Users className="size-4 shrink-0" aria-hidden="true" />
                {next.seats}
              </span>
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-white transition-colors group-hover:bg-sky group-hover:text-navy">
              <CalendarDays className="size-5" aria-hidden="true" />
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
