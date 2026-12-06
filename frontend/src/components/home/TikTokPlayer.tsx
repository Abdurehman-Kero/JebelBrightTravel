"use client";

import { useRef, useState, type ReactNode } from "react";
import { ExternalLink, Play } from "lucide-react";
import { useMayAutoStart } from "./motion-prefs";
import { TIKTOK, useTikTokPlayer } from "./useTikTokPlayer";
import { frameShape } from "./video-shape";
import { VideoStage } from "./VideoStage";

type Props = {
  /** The TikTok post id (digits); the player address is built from it. */
  id: string;
  title: string;
  /** Picture shown until the player is there (and the play button before that). */
  poster: ReactNode;
  /** Small badges drawn over the picture (the length, "Sample"). */
  overlay?: ReactNode;
  /** The featured video may start by itself when it is scrolled into view. */
  auto: boolean;
  /** The visitor chose to watch (tapped this video, or another one before it): the player is created now. */
  chosen: boolean;
  /** The video was made upright (TikTok videos usually are). */
  upright: boolean;
  /** What shows beside an upright video in a wide player. */
  sides?: ReactNode;
  onChoose: () => void;
  /** Where the video lives and the name of that website, for the link that always works. */
  href: string;
  platform: string;
  labels: { play: string; openOn: string; playerProblem: string };
};

/**
 * A TikTok video, played by TikTok's own embedded player (https://www.tiktok.com/player/v1/<id>), which is a plain iframe: no TikTok
 * script is loaded. Like a YouTube one, the featured video starts by itself when the visitor scrolls to it (never with reduced motion or
 * data saver on); any other one is created when tapped. It starts without sound and TikTok's own speaker button turns it on: the player
 * has no volume level a page can set, only mute and unmute (see useTikTokPlayer for what it tells us and when it pauses). Our cover stays
 * until the player is ready; if it is slow the visitor is also offered the link that opens the video on TikTok, and if it says it cannot
 * play (or TikTok refuses more players for a while) it is removed and the link stays. The iframe is sandboxed: it cannot navigate this page.
 */
export function TikTokPlayer({ id, title, poster, overlay, auto, chosen, upright, sides, onChoose, href, platform, labels }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [armed, setArmed] = useState(false);
  const mayAutoStart = useMayAutoStart(auto);
  const { shown, late, failed } = useTikTokPlayer(box, frame, { wanted: armed || chosen, mayAutoStart, onInView: () => setArmed(true) });
  const mounted = (armed || chosen) && !failed;
  const open = labels.openOn.replace("{platform}", platform);
  const problem = failed || (late && !shown);

  return (
    <div ref={box} className={`relative overflow-hidden bg-navy-950 ${frameShape(upright)}`}>
      {sides}
      <VideoStage upright={upright}>
        {mounted && (
          <iframe
            ref={frame}
            src={`${TIKTOK}/player/v1/${id}?autoplay=1&rel=0&native_context_menu=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
            className="absolute inset-0 size-full border-0"
          />
        )}
        <div className={`absolute inset-0 transition-opacity duration-500 ${shown ? "pointer-events-none opacity-0" : "opacity-100"}`}>{poster}</div>
      </VideoStage>

      {/* The play button and badges, over the whole player; they fade with the picture once TikTok's player says it is ready. */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${shown ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <span className="absolute start-3 top-3 rounded-md bg-navy-950/80 px-2 py-0.5 text-xs font-semibold text-white">{platform}</span>
        {!mounted && !failed && (
          <button type="button" onClick={onChoose} aria-label={labels.play.replace("{title}", title)} className="group absolute inset-0">
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-18 place-items-center rounded-full bg-sky text-navy shadow-pop transition-transform group-hover:scale-105 sm:size-20">
                <Play className="ms-1 size-8 fill-current" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
        {problem && (
          <div role="status" className="absolute inset-0 grid place-items-center bg-navy-950/75 p-6 text-center text-white">
            <div className="grid justify-items-center gap-4">
              <p className="font-semibold">{labels.playerProblem}</p>
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-sky px-5 py-3 font-bold text-navy shadow-pop hover:brightness-105">
                <ExternalLink className="size-5" aria-hidden="true" />
                {open}
              </a>
            </div>
          </div>
        )}
        {!problem && overlay}
      </div>
    </div>
  );
}
