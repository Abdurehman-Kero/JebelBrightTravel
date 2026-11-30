import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPosters, pickText, type Poster as PosterItem } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { btn, flipRtl } from "@/components/ui/styles";
import { PosterViewer } from "./PosterViewer";

/** Seconds each poster takes to pass: slow enough to read, fast enough to feel alive. */
const SECONDS_PER_POSTER = 7;
/** Each copy of the list holds at least this many posters, so it is wider than any screen and the loop has no gap. */
const MIN_PER_COPY = 8;

type Props = {
  t: Dictionary["announcements"];
  common: Dictionary["common"];
  locale: Locale;
};

function Poster({ item, title, href, labels }: { item: PosterItem; title: string; href: string; labels: { open: string; close: string; cta: string } }) {
  return (
    <li className="shrink-0">
      <PosterViewer image={item.image} title={title} href={href} labels={{ ...labels, open: fmt(labels.open, { title }) }} />
    </li>
  );
}

/**
 * Announcements from the office: poster graphics that glide slowly past, like the agency's printed rounds.
 * Staff upload them in the Staff Portal (Website > Announcements): the poster, a title per language, the service, an
 * optional link and the dates it is shown between. With none, the section is left out. Framed like the trip
 * videos: a light page with the letterhead's top corner. All motion is CSS (no scroll or timer code): the strip
 * stops while the pointer rests on it or a poster has keyboard focus, and for visitors who prefer reduced
 * motion it becomes an ordinary swipeable row.
 */
export async function Announcements({ t, common, locale }: Props) {
  const items = await getPosters();
  if (items.length === 0) return null;

  // One copy of the list, repeated until it is wide enough; the track holds two copies and moves by exactly one.
  const copy = Array.from({ length: Math.ceil(MIN_PER_COPY / items.length) }, () => items).flat();
  const seconds = copy.length * SECONDS_PER_POSTER;

  const list = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={`flex shrink-0 gap-4 pe-4 ${hidden ? "motion-reduce:hidden" : ""}`}
    >
      {copy.map((item, i) => (
        <Poster
          key={`${item.id}-${i}`}
          item={item}
          title={pickText(item.title, locale)}
          href={item.linkUrl ?? `/${locale}/request?service=${item.service}`}
          labels={{ open: t.open, close: common.close, cta: t.cta }}
        />
      ))}
    </ul>
  );

  return (
    <section id="announcements" aria-labelledby="announcements-title" className="cv-auto relative overflow-hidden bg-surface">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 h-auto w-[62%] sm:w-[46%] lg:w-[38%] ${flipRtl}`} />
      <div className="page-container relative pt-20 sm:pt-28">
        <SectionHeading id="announcements-title" eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
      </div>

      {/* Full-width strip with soft edges. The track holds two copies; moving it by half loops seamlessly. */}
      <div className="mt-10 overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]">
        <div
          style={{ animationDuration: `${seconds}s` }}
          className="flex w-max animate-marquee will-change-transform hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none rtl:[--marquee-end:50%]"
        >
          {list(false)}
          {list(true)}
        </div>
      </div>

      <div className="page-container flex flex-col gap-3 pb-14 pt-8 sm:flex-row sm:items-center sm:pb-20">
        <Link href={`/${locale}/request`} className={`${btn("primary", "lg")} rounded-full`}>
          {t.cta}
          <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
        </Link>
        <a href="#services" className={`${btn("outline", "lg")} rounded-full`}>
          {t.more}
        </a>
      </div>
    </section>
  );
}
