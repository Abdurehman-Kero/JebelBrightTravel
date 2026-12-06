"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, Play, Quote } from "lucide-react";
import type { VideoRef } from "@/lib/content";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { btn, flipRtl } from "@/components/ui/styles";
import { isUpright, uprightSizes, uprightWidth } from "./video-shape";
import { VideoPlayer } from "./VideoPlayer";

export type Story = {
  id: string;
  /** Where the video lives and how it plays (YouTube and TikTok play here, any other link opens its own website). */
  video: VideoRef;
  /** The cover picture, saved in our own storage when the story was added in the Staff Portal; the gradient is used when there is none. */
  thumbnail: StaticImageData | null;
  duration: string;
  sample: boolean;
  quote: string;
  name: string;
  detail: string;
};

type Props = {
  stories: Story[];
  labels: { play: string; sample: string; cta: string; pause: string; resume: string; soundOn: string; soundOff: string; fullscreen: string; exitFullscreen: string; openOn: string; playerProblem: string };
  ctaHref: string;
};

/**
 * One traveler story at a time: a large video frame, the traveler's quote and a row to pick another story.
 * The first story plays by itself when the visitor scrolls to it and pauses when scrolled away: a YouTube one silent first, then the
 * sound rises from quiet (see TripPlayer); a TikTok one without sound until its speaker is tapped (see TikTokPlayer). Other stories
 * start when tapped. A story can also be a link to any other website (a card that opens it there). Nothing from
 * YouTube or TikTok is downloaded before the player is about to start.
 */
export function StoryPlayer({ stories, labels, ctaHref }: Props) {
  const [activeId, setActiveId] = useState(stories[0]?.id);
  // True once the visitor has tapped a story: from then on stories no longer start by themselves.
  const [chosen, setChosen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const active = stories.find((s) => s.id === activeId) ?? stories[0];

  // On a phone the story list is a swipe row: once the visitor picks one, keep that card in the middle of the row.
  useEffect(() => {
    if (!chosen) return;
    listRef.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeId, chosen]);
  if (!active) return null;
  const upright = isUpright(active.video);

  const choose = (id: string) => {
    setActiveId(id);
    setChosen(true);
  };
  // TripPlayer fills "{title}" itself.
  const playLabels = { ...labels, play: labels.play.replace("{name}", "{title}") };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-12">
      <div className={`relative min-w-0 ${upright ? `mx-auto ${uprightWidth}` : ""}`}>
        <div className="relative overflow-hidden rounded-2xl bg-navy-950 shadow-pop ring-1 ring-navy/10 sm:rounded-3xl">
          <VideoPlayer
            key={active.id}
            video={active.video}
            title={active.name}
            cover={active.thumbnail}
            poster={
              <>
                {active.thumbnail ? (
                  <Image src={active.thumbnail} alt="" fill sizes={upright ? uprightSizes(active.thumbnail, 360) : "(min-width: 1024px) 720px, 100vw"} className="object-cover" />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-navy via-navy-800 to-sky-700" />
                )}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-950/80 to-transparent" />
              </>
            }
            overlay={
              <>
                {active.sample && (
                  <span className="absolute start-3 top-3">
                    <SampleBadge label={labels.sample} tone="dark" />
                  </span>
                )}
                {active.duration && (
                  <span className="absolute bottom-3 end-3 rounded-md bg-navy-950/80 px-2 py-0.5 text-sm font-semibold text-white" dir="ltr">
                    {active.duration}
                  </span>
                )}
              </>
            }
            auto={!chosen}
            chosen={chosen}
            onChoose={() => setChosen(true)}
            labels={playLabels}
          />
        </div>
      </div>

      <div className="text-center lg:text-start">
        <figure>
          <Quote className={`mx-auto size-7 fill-sky-100 text-sky sm:size-10 lg:mx-0 ${flipRtl}`} aria-hidden="true" />
          <blockquote className="mt-2 text-base leading-relaxed text-navy sm:mt-3 sm:text-2xl">{active.quote}</blockquote>
          <figcaption className="mt-4 flex items-center justify-center gap-3 border-t border-line pt-4 text-start sm:mt-5 sm:pt-5 lg:justify-start">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-sky text-base font-bold text-navy sm:size-11 sm:text-lg">
              {Array.from(active.name)[0]}
            </span>
            <span>
              <span className="block text-[0.95rem] font-bold text-navy sm:text-base">{active.name}</span>
              <span className="block text-xs text-ink-muted sm:text-sm">{active.detail}</span>
            </span>
          </figcaption>
        </figure>
        <Link href={ctaHref} className={`${btn("primary", "md")} mt-4 sm:mt-6`}>
          {labels.cta}
          <ArrowRight className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
        </Link>
      </div>

      <ul ref={listRef} className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 sm:scroll-px-6 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:col-span-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {stories.map((story) => {
          const current = story.id === active.id;
          const tall = isUpright(story.video);
          return (
            <li key={story.id} className="w-52 shrink-0 snap-start sm:w-64 lg:w-auto">
              <button
                type="button"
                onClick={() => choose(story.id)}
                aria-label={labels.play.replace("{name}", story.name)}
                aria-current={current ? "true" : undefined}
                className="group flex w-full items-center gap-2.5 rounded-xl bg-white p-1.5 text-start sm:gap-3 sm:rounded-2xl sm:p-2 shadow-card ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-sky aria-[current]:bg-sky-50 aria-[current]:ring-sky"
              >
                {/* On phones an upright video has an upright picture, as high as the others; from tablet width all are wide. */}
                <span className={`relative block shrink-0 overflow-hidden rounded-lg sm:rounded-xl ${tall ? "mx-[2.05078125rem] aspect-[9/16] w-[1.8984375rem] sm:mx-[2.392578125rem] sm:w-[2.21484375rem] md:mx-0 md:aspect-video md:w-28" : "aspect-video w-24 sm:w-28"}`}>
                  {story.thumbnail ? (
                    <Image src={story.thumbnail} alt="" fill sizes="112px" className={`object-cover ${tall ? "object-[50%_30%]" : ""}`} />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-navy via-navy-800 to-sky-700" />
                  )}
                  <span className="absolute inset-0 grid place-items-center">
                    <span className={`grid place-items-center rounded-full bg-white/90 text-navy ${tall ? "size-6 md:size-8" : "size-8"}`}>
                      <Play className={`ms-0.5 fill-current ${tall ? "size-3 md:size-3.5" : "size-3.5"}`} aria-hidden="true" />
                    </span>
                  </span>
                  {story.video.provider !== "youtube" && <span className={`absolute start-1 top-1 rounded bg-navy-950/80 px-1 text-[0.65rem] font-semibold text-white ${tall ? "hidden md:block" : ""}`}>{story.video.platform}</span>}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-[0.85rem] font-semibold leading-snug text-navy sm:text-base">{story.name}</span>
                  <span className="block truncate text-xs text-ink-muted sm:text-sm">{story.detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* Phones: one dot per story, the current one longer (a hint of where you are in the row). */}
      <div aria-hidden="true" className="-mt-2 flex items-center justify-center gap-1.5 lg:hidden">
        {stories.map((story) => (
          <span key={story.id} className={`h-1.5 rounded-full transition-all ${story.id === active.id ? "w-5 bg-sky" : "w-1.5 bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
