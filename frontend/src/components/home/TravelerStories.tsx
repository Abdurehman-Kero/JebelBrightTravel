import Image from "next/image";
import backdrop from "@/assets/hero/flights-madinah.jpg";
import { getStories, pickText } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryPlayer, type Story } from "./StoryPlayer";

/**
 * Traveler stories: video interviews with pilgrims and travelers who used the service. The videos live on the
 * agency's YouTube channel or TikTok (or any other website: then the card opens it there), so the site stores and streams
 * nothing itself; staff add each one in the Staff Portal (Website > Traveler stories) with the traveler's name, trip and a
 * short quote per language, only with the traveler's consent. A first YouTube story plays by itself when scrolled into view
 * (silent first, then the sound rises from quiet); a TikTok story plays only when tapped; nothing from YouTube or TikTok loads
 * before that. Stories without a video link are not shown here; with none, the section is left out.
 */
export async function TravelerStories({
  t,
  common,
  videos,
  locale,
}: {
  t: Dictionary["testimonials"];
  common: Dictionary["common"];
  videos: Dictionary["videos"];
  locale: Locale;
}) {
  const stories: Story[] = (await getStories()).flatMap((s) =>
    s.video ? [{ id: s.id, video: s.video, thumbnail: s.cover, duration: s.duration, sample: false, quote: pickText(s.quote, locale), name: s.name, detail: pickText(s.detail, locale) }] : [],
  );
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="stories-title" className="cv-auto relative isolate overflow-hidden bg-surface py-16 sm:py-24">
      {/* Light, like the sections around it: the Madinah minarets show faintly, and the wash is pure white at the
          top and bottom so the section melts into its neighbours (no edge). The dark video frame floats on it. */}
      <Image src={backdrop} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_30%]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(255_255_255)_0%,rgb(244_246_250/0.9)_22%,rgb(244_246_250/0.86)_70%,rgb(255_255_255)_100%)]"
      />
      <div className="page-container">
        <SectionHeading id="stories-title" eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <StoryPlayer stories={stories} labels={{ play: t.watch, sample: common.sample, cta: videos.cta, pause: videos.pause, resume: videos.resume, soundOn: videos.soundOn, soundOff: videos.soundOff, fullscreen: videos.fullscreen, exitFullscreen: videos.exitFullscreen, openOn: videos.openOn, playerProblem: videos.playerProblem }} ctaHref={`/${locale}/request`} />
      </div>
    </section>
  );
}
