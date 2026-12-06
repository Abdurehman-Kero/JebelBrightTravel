"use client";

import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import type { VideoRef } from "@/lib/content";
import { LinkCard } from "./LinkCard";
import { TikTokPlayer } from "./TikTokPlayer";
import { TripPlayer } from "./TripPlayer";
import { isUpright } from "./video-shape";
import { SoftSides } from "./VideoStage";

type Labels = { play: string; pause: string; resume: string; soundOn: string; soundOff: string; fullscreen: string; exitFullscreen: string; openOn: string; playerProblem: string };

/** Whether a video plays on our pages (YouTube, TikTok); any other video is a card that opens its own website. */
export const playsHere = (video: VideoRef) => video.id !== null && (video.provider === "youtube" || video.provider === "tiktok");

/**
 * The player of one video, whatever website it is from: YouTube in our own controlled player, TikTok in TikTok's embedded player (either
 * may start by itself, quietly, when it is the featured one), anything else as a card with a link. Every one of them
 * is created only when a visitor taps (or, for the featured YouTube video, when it is scrolled into view), so nothing third-party
 * loads with the page. The player takes the width of what holds it; its shape follows the video's on phones and is wide from tablet width.
 */
export function VideoPlayer({
  video,
  title,
  poster,
  cover,
  overlay,
  auto,
  chosen,
  onChoose,
  labels,
}: {
  video: VideoRef;
  title: string;
  poster: ReactNode;
  /** The cover picture, for the sides of an upright video in a wide player. */
  cover: StaticImageData | null;
  overlay?: ReactNode;
  /** The featured video may start by itself when it is scrolled into view. */
  auto: boolean;
  chosen: boolean;
  onChoose: () => void;
  labels: Labels;
}) {
  const upright = isUpright(video);
  const sides = upright && cover ? <SoftSides cover={cover} /> : null;
  if (video.provider === "youtube" && video.id) {
    return <TripPlayer upright={upright} sides={sides} youtubeId={video.id} title={title} poster={poster} overlay={overlay} auto={auto} chosen={chosen} onChoose={onChoose} labels={labels} />;
  }
  if (video.provider === "tiktok" && video.id) {
    return <TikTokPlayer upright={upright} sides={sides} id={video.id} title={title} poster={poster} overlay={overlay} auto={auto} chosen={chosen} onChoose={onChoose} href={video.url} platform={video.platform} labels={labels} />;
  }
  return <LinkCard upright={upright} sides={sides} href={video.url} label={labels.openOn.replace("{platform}", video.platform)} poster={poster} overlay={overlay} platform={video.platform} />;
}
