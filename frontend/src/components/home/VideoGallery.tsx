"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play, Wifi } from "lucide-react";
import { TripPlayer } from "./TripPlayer";
import type { VideoCategory } from "@/content/home-sample";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { btn, flipRtl } from "@/components/ui/styles";

export type GalleryVideo = {
  id: string;
  title: string;
  category: VideoCategory;
  categoryLabel: string;
  duration: string;
  youtubeId: string | null;
  sample: boolean;
};

type Labels = { play: string; sampleNotice: string; sample: string; cta: string; pause: string; resume: string; soundOn: string; soundOff: string; fullscreen: string; exitFullscreen: string; dataNote: string; list: string };

// Poster tones per category, all from the brand palette (used until real thumbnails exist).
const tones: Record<VideoCategory, string> = {
  umrah: "from-navy via-navy-800 to-sky-700",
  hajj: "from-navy-950 via-navy-900 to-navy",
  tours: "from-sky-700 via-sky-600 to-sky",
  story: "from-navy-900 via-navy to-sky-600",
};

function Poster({ video, large }: { video: GalleryVideo; large?: boolean }) {
  if (video.youtubeId) {
    return (
      <Image
        // 16:9 thumbnails without the black bars of the default 4:3 one: large for the player, small for the list.
        src={`https://i.ytimg.com/vi/${video.youtubeId}/${large ? "maxresdefault" : "mqdefault"}.jpg`}
        alt=""
        fill
        sizes={large ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 160px, 240px"}
        className="object-cover"
      />
    );
  }
  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${tones[video.category]}`}>
      <div className="dots absolute inset-0 opacity-50" />
      <Image src="/brand/mark-reverse.svg" alt="" width={1211} height={681} className="absolute bottom-[12%] end-[8%] w-[42%] opacity-30" />
    </div>
  );
}

/**
 * Trip videos (owner request): a featured player plus a playlist. The featured video starts by itself, quietly,
 * when the visitor scrolls to it (see TripPlayer); every other video loads only when tapped, so no mobile data
 * is spent on videos nobody watches.
 */
export function VideoGallery({ videos, labels, ctaHref }: { videos: GalleryVideo[]; labels: Labels; ctaHref: string }) {
  const [activeId, setActiveId] = useState(videos[0]?.id);
  // True once the visitor has tapped a video: from then on the featured video no longer starts by itself.
  const [chosen, setChosen] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const active = videos.find((v) => v.id === activeId) ?? videos[0];
  if (!active) return null;

  const choose = (id: string) => {
    setActiveId(id);
    setChosen(true);
    playerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  return (
    <>
    <div className="mt-10 grid gap-6 lg:grid-cols-[1.65fr_1fr] lg:gap-8">
      <div className="relative self-start">
        {/* A soft sky glow behind the player: a plain gradient, no blur. */}
        <div aria-hidden="true" className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-[radial-gradient(70%_70%_at_25%_15%,rgb(22_170_218/0.16),transparent_70%)]" />
      <div ref={playerRef} className="overflow-hidden rounded-3xl bg-navy-950 text-white shadow-pop ring-1 ring-navy/20">
        {active.youtubeId ? (
          <TripPlayer
            key={active.id}
            youtubeId={active.youtubeId}
            title={active.title}
            poster={<Poster video={active} large />}
            overlay={
              <span className="absolute bottom-3 end-3 rounded-md bg-navy-950/80 px-2 py-0.5 text-sm font-semibold" dir="ltr">{active.duration}</span>
            }
            auto={!chosen}
            chosen={chosen}
            onChoose={() => setChosen(true)}
            labels={labels}
          />
        ) : (
          <div className="relative grid aspect-video place-items-center bg-navy-950 p-6 text-center">
            <div>
              <SampleBadge label={labels.sample} tone="dark" />
              <p className="mt-3 text-lg font-semibold">{labels.sampleNotice}</p>
              <p className="mt-1 text-on-navy">{active.title}</p>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-sky">
              {active.categoryLabel}
              {active.sample && <SampleBadge label={labels.sample} tone="dark" />}
            </p>
            <p className="mt-0.5 text-lg font-bold">{active.title}</p>
          </div>
          <Link href={ctaHref} className={`${btn("accent", "md")} shrink-0`}>
            {labels.cta}
            <ArrowRight className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
      </div>
      </div>

      {/* Phones: a row that swipes sideways. Desktop: a column exactly as tall as the player, scrolling up and down when there are more videos than fit. */}
      <div className="relative min-h-0 lg:min-w-0">
      <ul
        aria-label={labels.list}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:absolute lg:inset-0 lg:mx-0 lg:grid lg:snap-none lg:content-start lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-contain lg:px-0 lg:pe-2 lg:pb-0 lg:[scrollbar-color:var(--color-line)_transparent] lg:[scrollbar-width:thin]"
      >
        {videos.map((video) => {
          const current = video.id === active.id;
          return (
            <li key={video.id} className="w-60 shrink-0 snap-start lg:w-auto">
              <button
                type="button"
                onClick={() => choose(video.id)}
                aria-label={labels.play.replace("{title}", video.title)}
                aria-current={current ? "true" : undefined}
                className="group flex w-full flex-col gap-2 rounded-xl p-1.5 text-start ring-1 ring-transparent transition-colors hover:bg-surface aria-[current]:bg-sky-50 aria-[current]:ring-sky lg:flex-row lg:items-center lg:gap-3"
              >
                <span className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-lg lg:w-40">
                  <Poster video={video} />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-10 place-items-center rounded-full bg-white/90 text-navy">
                      <Play className="ms-0.5 size-4 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="absolute bottom-1.5 end-1.5 rounded bg-navy-950/80 px-1.5 text-xs font-semibold text-white" dir="ltr">{video.duration}</span>
                </span>
                <span className="min-w-0 px-1 lg:px-0">
                  <span className="block text-xs font-semibold text-sky-700">{video.categoryLabel}</span>
                  <span className="mt-0.5 block font-semibold leading-snug text-navy">{video.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </div>
    </div>
    <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-ink-muted">
      {videos.some((v) => v.sample) && <SampleBadge label={labels.sample} />}
      <Wifi className="size-3.5 shrink-0 text-sky-600" aria-hidden="true" />
      {labels.dataNote}
    </p>
    </>
  );
}
