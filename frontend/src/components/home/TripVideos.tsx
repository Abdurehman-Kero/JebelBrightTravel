import { getVideos, pickText } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { LetterheadBottom, LetterheadTop } from "@/components/brand/Letterhead";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { flipRtl } from "@/components/ui/styles";
import { VideoGallery, type GalleryVideo } from "./VideoGallery";

// Many visitors prefer watching to reading, so real trip videos sit high on the home page.
// Framed like the agency's letterhead (owner request): its top corner above, its bottom band below.
// The videos are the published ones of the Staff Portal's Website > Videos (a YouTube, TikTok or other link, a cover saved in our
// own storage, a title per language); with none, the section is left out.
export async function TripVideos({ t, common, locale }: { t: Dictionary["videos"]; common: Dictionary["common"]; locale: Locale }) {
  const videos: GalleryVideo[] = (await getVideos()).map((v) => ({
    id: v.id,
    title: pickText(v.title, locale),
    category: v.category,
    categoryLabel: t.categories[v.category],
    duration: v.duration,
    video: v.video,
    thumbnail: v.cover,
    sample: false,
  }));
  if (videos.length === 0) return null;

  return (
    <section id="videos" aria-labelledby="videos-title" className="cv-auto relative overflow-hidden bg-white">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 h-auto w-[40%] sm:w-[46%] lg:w-[38%] ${flipRtl}`} />
      <div className="page-container relative pb-10 pt-12 sm:pb-16 sm:pt-28">
        <SectionHeading
          id="videos-title"
          eyebrow={t.eyebrow}
          title={t.title}
          subtitle={t.subtitle}
        />
        <VideoGallery
          videos={videos}
          ctaHref={`/${locale}/umrah`}
          labels={{
            play: t.play,
            sampleNotice: t.sampleNotice,
            sample: common.sample,
            cta: t.cta,
            pause: t.pause,
            resume: t.resume,
            soundOn: t.soundOn,
            soundOff: t.soundOff,
            fullscreen: t.fullscreen,
            exitFullscreen: t.exitFullscreen,
            openOn: t.openOn,
            playerProblem: t.playerProblem,
            dataNote: t.dataNote,
            list: t.eyebrow,
          }}
        />
      </div>
      <LetterheadBottom className={`block h-10 w-full sm:h-24 lg:h-32 ${flipRtl}`} />
    </section>
  );
}
