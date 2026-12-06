import { getStories, pickText } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryPlayer, type Story } from "./StoryPlayer";

/**
 * Traveler stories: video interviews with pilgrims and travelers who used the service. The videos live on the
 * agency's YouTube channel or TikTok (or any other website: then the card opens it there), so the site stores and streams
 * nothing itself; staff add each one in the Staff Portal (Website > Traveler stories) with the traveler's name, trip and a
 * short quote per language, only with the traveler's consent. The first story plays by itself when scrolled into view (YouTube:
 * silent first, then the sound rises from quiet; TikTok: silent until its speaker is tapped); nothing from YouTube or TikTok loads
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
    <section aria-labelledby="stories-title" className="cv-auto relative overflow-hidden bg-surface py-12 sm:py-24">
      {/* Plain light surface, like the sections around it (no photo behind it any more): the dark video frame stands out on it. */}
      <div className="page-container">
        <SectionHeading id="stories-title" eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <StoryPlayer stories={stories} labels={{ play: t.watch, sample: common.sample, cta: videos.cta, pause: videos.pause, resume: videos.resume, soundOn: videos.soundOn, soundOff: videos.soundOff, fullscreen: videos.fullscreen, exitFullscreen: videos.exitFullscreen, openOn: videos.openOn, playerProblem: videos.playerProblem }} ctaHref={`/${locale}/request`} />
      </div>
    </section>
  );
}
