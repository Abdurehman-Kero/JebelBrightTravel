"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Play, Wifi } from "lucide-react";
import { playsHere, VideoPlayer } from "./VideoPlayer";
import type { VideoCategory, VideoRef } from "@/lib/content";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { btn, flipRtl } from "@/components/ui/styles";

export type GalleryVideo = {
  id: string;
  title: string;
  category: VideoCategory;
  categoryLabel: string;
  duration: string;
  /** Where the video lives and how it plays (YouTube and TikTok play here, any other link opens its own website). */
  video: VideoRef | null;
  /** The cover picture, saved in our own storage when the video was added in the Staff Portal; the gradient is used when there is none. */
  thumbnail: StaticImageData | null;
  sample: boolean;
};

type Labels = {
  play: string;
  sampleNotice: string;
  sample: string;
  cta: string;
  pause: string;
  resume: string;
  soundOn: string;
  soundOff: string;
  fullscreen: string;
  exitFullscreen: string;
  openOn: string;
  playerProblem: string;
  dataNote: string;
  list: string;
};

// Poster tones per category, all from the brand palette (used until real thumbnails exist).
const tones: Record<VideoCategory, string> = {
  umrah: "from-navy via-navy-800 to-sky-700",
  hajj: "from-navy-950 via-navy-900 to-navy",
  tours: "from-sky-700 via-sky-600 to-sky",
  story: "from-navy-900 via-navy to-sky-600",
};

function Poster({ video, large }: { video: GalleryVideo; large?: boolean }) {
  // A TikTok video is vertical: its player box is a narrow portrait, so its picture is never asked for at the full width of the card.
  const portrait = large && video.video?.provider === "tiktok" && video.video.id !== null;
  if (video.thumbnail) {
    return (
      <Image
        // The same picture for the player and the list; next/image serves each in the right size.
        src={video.thumbnail}
        alt=""
        fill
        sizes={portrait ? "(min-width: 640px) 360px, 90vw" : large ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 160px, 240px"}
        className="object-cover object-[50%_30%]"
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
 * Trip videos (owner request): a featured player plus a playlist. A featured YouTube video starts by itself, quietly,
 * when the visitor scrolls to it (see TripPlayer); every other video loads only when tapped, so no mobile data
 * is spent on videos nobody watches. A video can be from YouTube or TikTok (both play here, see VideoPlayer) or any other
 * website (a card that opens it there); every one also has its "Open on ..." address.
 */
export function VideoGallery({ videos, labels, ctaHref }: { videos: GalleryVideo[]; labels: Labels; ctaHref: string }) {
  const [activeId, setActiveId] = useState(videos[0]?.id);
  // True once the visitor has tapped a video: from then on the featured video no longer starts by itself.
  const [chosen, setChosen] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  // On a phone the playlist is a swipe row: once the visitor picks a video, keep that card in the middle of the row.
  useEffect(() => {
    if (!chosen) return;
    listRef.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeId, chosen]);
  if (!active) return null;

  const choose = (id: string) => {
    setActiveId(id);
    setChosen(true);
    playerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  return (
    <>
    {/* grid-cols-1 and min-w-0: a wide row of playlist cards must never stretch the player (and the page) on a phone. */}
    <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-[1.65fr_1fr] lg:gap-8">
      <div className="relative min-w-0 self-start">
      <div ref={playerRef} className="overflow-hidden rounded-2xl bg-navy-950 text-white shadow-pop ring-1 ring-navy/20 sm:rounded-3xl">
        {active.video ? (
          <VideoPlayer
            key={active.id}
            video={active.video}
            title={active.title}
            poster={<Poster video={active} large />}
            overlay={active.duration ? <span className="absolute bottom-3 end-3 rounded-md bg-navy-950/80 px-2 py-0.5 text-sm font-semibold" dir="ltr">{active.duration}</span> : undefined}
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
        <div className="flex flex-col items-center gap-3 p-4 text-center sm:flex-row sm:justify-between sm:gap-4 sm:p-6 sm:text-start">
          <div>
            <p className="flex items-center justify-center gap-2 text-xs font-semibold text-sky sm:justify-start sm:text-sm">
              {active.categoryLabel}
              {active.sample && <SampleBadge label={labels.sample} tone="dark" />}
            </p>
            <p className="mt-0.5 text-base font-bold sm:text-lg">{active.title}</p>
            {/* The address always works: a video that plays here can also be opened where it lives. */}
            {active.video && playsHere(active.video) && (
              <a href={active.video.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-sky hover:underline sm:mt-1.5 sm:text-sm">
                <ExternalLink className="size-3.5" aria-hidden="true" />
                {labels.openOn.replace("{platform}", active.video.platform)}
              </a>
            )}
          </div>
          <Link href={ctaHref} className={`${btn("accent", "md")} shrink-0`}>
            {labels.cta}
            <ArrowRight className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
      </div>
      </div>

      {/* Phones: a row that swipes sideways. Desktop: a column exactly as tall as the player, scrolling up and down when there are more videos than fit. */}
      <div className="relative min-h-0 min-w-0">
      <ul
        ref={listRef}
        aria-label={labels.list}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 sm:scroll-px-6 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:absolute lg:inset-0 lg:mx-0 lg:grid lg:snap-none lg:content-start lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-contain lg:px-0 lg:pe-2 lg:pb-0 lg:[scrollbar-color:var(--color-line)_transparent] lg:[scrollbar-width:thin]"
      >
        {videos.map((video) => {
          const current = video.id === active.id;
          return (
            <li key={video.id} className="w-40 shrink-0 snap-start sm:w-60 lg:w-auto">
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
                    <span className="grid size-8 place-items-center rounded-full bg-white/90 text-navy sm:size-10">
                      <Play className="ms-0.5 size-3.5 fill-current sm:size-4" aria-hidden="true" />
                    </span>
                  </span>
                  {video.duration && <span className="absolute bottom-1.5 end-1.5 rounded bg-navy-950/80 px-1.5 text-xs font-semibold text-white" dir="ltr">{video.duration}</span>}
                  {video.video && video.video.provider !== "youtube" && <span className="absolute start-1.5 top-1.5 rounded bg-navy-950/80 px-1.5 text-xs font-semibold text-white">{video.video.platform}</span>}
                </span>
                <span className="min-w-0 px-1 lg:px-0">
                  <span className="block text-[0.7rem] font-semibold text-sky-700 sm:text-xs">{video.categoryLabel}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[0.8rem] font-semibold leading-snug text-navy sm:text-base">{video.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* Phones: one dot per video, the current one longer (only a hint of where you are in the row; the cards are the buttons). */}
      <div aria-hidden="true" className="mt-2 flex items-center justify-center gap-1.5 lg:hidden">
        {videos.map((video) => (
          <span key={video.id} className={`h-1.5 rounded-full transition-all ${video.id === active.id ? "w-5 bg-sky" : "w-1.5 bg-line"}`} />
        ))}
      </div>
      </div>
    </div>
    <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[0.7rem] text-ink-muted sm:mt-6 sm:text-xs">
      {videos.some((v) => v.sample) && <SampleBadge label={labels.sample} />}
      <Wifi className="size-3.5 shrink-0 text-sky-600" aria-hidden="true" />
      {labels.dataNote}
    </p>
    </>
  );
}
