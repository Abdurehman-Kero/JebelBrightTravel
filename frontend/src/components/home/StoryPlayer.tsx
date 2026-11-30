"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Play, Quote } from "lucide-react";
import type { VideoRef } from "@/lib/content";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { btn, flipRtl } from "@/components/ui/styles";
import { playsHere, VideoPlayer } from "./VideoPlayer";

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
 * A first YouTube story plays by itself when the visitor scrolls to it (see TripPlayer: silent first, then the sound
 * rises from quiet; paused when scrolled away). Other stories start, with sound, when tapped. A story can also be a TikTok
 * video (it plays here, only when tapped) or a link to any other website (a card that opens it there). Nothing from
 * YouTube or TikTok is downloaded before the player is about to start.
 */
export function StoryPlayer({ stories, labels, ctaHref }: Props) {
  const [activeId, setActiveId] = useState(stories[0]?.id);
  // True once the visitor has tapped a story: from then on stories no longer start by themselves.
  const [chosen, setChosen] = useState(false);
  const active = stories.find((s) => s.id === activeId) ?? stories[0];
  if (!active) return null;

  const choose = (id: string) => {
    setActiveId(id);
    setChosen(true);
  };
  // TripPlayer fills "{title}" itself.
  const playLabels = { ...labels, play: labels.play.replace("{name}", "{title}") };

  return (
    <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-12">
      <div className="relative min-w-0">
        <div aria-hidden="true" className="absolute -bottom-2 -end-2 size-full rounded-3xl border-2 border-sky/60 sm:-bottom-4 sm:-end-4" />
        <div className="relative overflow-hidden rounded-3xl bg-navy-950 shadow-[0_28px_50px_-24px_rgb(16_26_58/0.55)] ring-1 ring-navy/10">
          <VideoPlayer
            key={active.id}
            video={active.video}
            title={active.name}
            poster={
              <>
                {active.thumbnail ? (
                  <Image src={active.thumbnail} alt="" fill sizes="(min-width: 1024px) 720px, 100vw" className="object-cover" />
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

      <div>
        <figure>
          <Quote className={`size-10 fill-sky-100 text-sky ${flipRtl}`} aria-hidden="true" />
          <blockquote className="mt-3 text-xl leading-relaxed text-navy sm:text-2xl">{active.quote}</blockquote>
          <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-5">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-sky text-lg font-bold text-navy">
              {Array.from(active.name)[0]}
            </span>
            <span>
              <span className="block font-bold text-navy">{active.name}</span>
              <span className="block text-sm text-ink-muted">{active.detail}</span>
            </span>
          </figcaption>
        </figure>
        <Link href={ctaHref} className={`${btn("primary", "md")} mt-6`}>
          {labels.cta}
          <ArrowRight className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
        </Link>
        {/* The address always works: a story that plays here can also be opened where it lives. */}
        {playsHere(active.video) && (
          <a href={active.video.url} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-navy">
            <ExternalLink className="size-3.5" aria-hidden="true" />
            {labels.openOn.replace("{platform}", active.video.platform)}
          </a>
        )}
      </div>

      <ul className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 sm:scroll-px-6 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:col-span-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {stories.map((story) => {
          const current = story.id === active.id;
          return (
            <li key={story.id} className="w-64 shrink-0 snap-start lg:w-auto">
              <button
                type="button"
                onClick={() => choose(story.id)}
                aria-label={labels.play.replace("{name}", story.name)}
                aria-current={current ? "true" : undefined}
                className="group flex w-full items-center gap-3 rounded-2xl bg-white p-2 text-start shadow-card ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-sky aria-[current]:bg-sky-50 aria-[current]:ring-sky"
              >
                <span className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-xl">
                  {story.thumbnail ? (
                    <Image src={story.thumbnail} alt="" fill sizes="112px" className="object-cover" />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-navy via-navy-800 to-sky-700" />
                  )}
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-8 place-items-center rounded-full bg-white/90 text-navy">
                      <Play className="ms-0.5 size-3.5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  {story.video.provider !== "youtube" && <span className="absolute start-1 top-1 rounded bg-navy-950/80 px-1 text-[0.65rem] font-semibold text-white">{story.video.platform}</span>}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block font-semibold leading-snug text-navy">{story.name}</span>
                  <span className="block truncate text-sm text-ink-muted">{story.detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
