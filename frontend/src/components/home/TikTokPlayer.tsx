"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ExternalLink, Play } from "lucide-react";

const ORIGIN = "https://www.tiktok.com";
/** If the player has not said it is ready by then (slow network, an ad blocker, a country where TikTok is closed), the visitor is shown the link too. */
const READY_TIMEOUT_MS = 10000;
/** Below this much visible it pauses itself, so nothing plays off screen. */
const STOP_RATIO = 0.2;

type Props = {
  /** The TikTok post id (digits); the player address is built from it. */
  id: string;
  title: string;
  /** Picture shown until the player is there (and the play button before that). */
  poster: ReactNode;
  /** Small badges drawn over the picture (the length, "Sample"). */
  overlay?: ReactNode;
  /** The visitor chose to watch (tapped this video, or another one before it): the player is created now. */
  chosen: boolean;
  onChoose: () => void;
  /** Where the video lives and the name of that website, for the link that always works. */
  href: string;
  platform: string;
  labels: { play: string; openOn: string; playerProblem: string };
};

/**
 * A TikTok video, played by TikTok's own embedded player (https://www.tiktok.com/player/v1/<id>), which is a plain iframe: no TikTok
 * script is loaded, and nothing at all from TikTok before the visitor taps play. It is never started by itself (TikTok's player
 * brings its own controls, and its video is vertical, so it sits in a portrait box). The page only listens to what the player says:
 * our cover picture stays until the player says it is ready (so a blocked or failing player never shows the browser's error page in
 * the card); if it is slow, the visitor is shown the link that opens the video on TikTok next to the cover (and it goes away again
 * if the player does come up); if the player reports that it cannot play the video, it is removed and the link stays.
 * It pauses when scrolled out of view and when the browser tab is hidden. The iframe is sandboxed: it cannot navigate this page.
 */
export function TikTokPlayer({ id, title, poster, overlay, chosen, onChoose, href, platform, labels }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const playing = useRef(false);
  const readyRef = useRef(false);
  // TikTok's own picture or video is showing, so ours can go.
  const [shown, setShown] = useState(false);
  // The player has been starting for too long: the link is offered, the player is still waited for.
  const [late, setLate] = useState(false);
  // The player reported that it cannot play this video here: it is removed and the link stays.
  const [failed, setFailed] = useState(false);
  const mounted = chosen && !failed;
  const open = labels.openOn.replace("{platform}", platform);
  const problem = failed || (late && !shown);

  // What the player tells us, through its own message channel.
  useEffect(() => {
    if (!mounted) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== ORIGIN || event.source !== frame.current?.contentWindow) return;
      const data = event.data as { type?: string; value?: unknown } | null;
      if (data === null || typeof data !== "object") return; // TikTok also posts plain text for its own statistics
      if (data.type === "onPlayerReady") {
        readyRef.current = true;
        setShown(true);
        setLate(false);
      } else if (data.type === "onStateChange") {
        playing.current = data.value === 1;
        if (data.value === 1) {
          setShown(true);
          setLate(false);
        }
      } else if (data.type === "onPlayerError") {
        const value = data.value as { errorCode?: number } | number | null;
        const code = typeof value === "number" ? value : value?.errorCode;
        // 1001 the video is gone, 2001 TikTok cannot serve it, 3001 it cannot play. (3002 only means autoplay was refused: its own play button is there.)
        if (code === 1001 || code === 2001 || code === 3001) setFailed(true);
      }
    };
    window.addEventListener("message", onMessage);
    const timer = window.setTimeout(() => {
      if (!readyRef.current) setLate(true);
    }, READY_TIMEOUT_MS);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
    };
  }, [mounted]);

  // Pause when scrolled away (it is not started again by itself).
  useEffect(() => {
    const node = box.current;
    if (!node || !mounted) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < STOP_RATIO && playing.current) frame.current?.contentWindow?.postMessage({ type: "pause", "x-tiktok-player": true }, ORIGIN);
      },
      { threshold: [0, STOP_RATIO] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mounted]);

  // Pause when the browser tab is hidden (another tab, a minimised window, a locked phone); it is not started again by itself.
  useEffect(() => {
    if (!mounted) return;
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && playing.current) frame.current?.contentWindow?.postMessage({ type: "pause", "x-tiktok-player": true }, ORIGIN);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [mounted]);

  return (
    // TikTok's videos are vertical: a portrait box, as wide as fits the screen and never taller than 80% of it.
    <div ref={box} className="relative mx-auto aspect-[9/16] w-[min(100%,22.5rem,max(16rem,calc(80svh*9/16)))] overflow-hidden bg-navy-950">
      {mounted && (
        <iframe
          ref={frame}
          src={`${ORIGIN}/player/v1/${id}?autoplay=1&rel=0&native_context_menu=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
          className="absolute inset-0 size-full border-0"
        />
      )}

      {/* Picture and badges; fades away once TikTok's player says it is ready. */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${shown && !failed ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        {poster}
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
