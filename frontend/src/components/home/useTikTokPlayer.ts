"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export const TIKTOK = "https://www.tiktok.com";
/** If the player has not said it is ready by then (slow network, an ad blocker, a country where TikTok is closed), the visitor is shown the link too. */
const READY_TIMEOUT_MS = 10000;
/** How much of the player must be visible before it starts by itself. */
const START_RATIO = 0.6;
/** Below this much visible it pauses itself, so nothing plays (or talks) off screen. */
const STOP_RATIO = 0.2;

/**
 * Whether a player error means the video will not play: 1001 the video is gone, 2xxx TikTok cannot serve it (2005: it refuses more
 * players for this website for a while, and would show its own "Watch this video on TikTok" screen), 3001 it cannot play.
 * (3002 only means autoplay was refused: its own play button is there.)
 */
export const isFatalError = (code: number | undefined) => code !== undefined && (code === 1001 || code === 3001 || (code >= 2000 && code < 3000));

type Options = {
  /** The player should exist (it started by itself or was chosen). */
  wanted: boolean;
  /** It may start by itself once it is well in view. */
  mayAutoStart: boolean;
  onInView: () => void;
};

/**
 * Listens to a TikTok player through its own message channel and keeps it quiet when nobody is looking: it pauses when scrolled away or
 * when the browser tab is hidden, and carries on when it is back (a video the visitor paused stays paused).
 */
export function useTikTokPlayer(box: RefObject<HTMLDivElement | null>, frame: RefObject<HTMLIFrameElement | null>, { wanted, mayAutoStart, onInView }: Options) {
  // TikTok's own picture or video is showing, so ours can go.
  const [shown, setShown] = useState(false);
  // The player has been starting for too long: the link is offered, the player is still waited for.
  const [late, setLate] = useState(false);
  const [failed, setFailed] = useState(false);
  const mounted = wanted && !failed;
  const playing = useRef(false);
  const ready = useRef(false);
  const offScreen = useRef(false);
  // We paused it (not the visitor), so we start it again when it is back.
  const heldByUs = useRef(false);
  const inViewRef = useRef(onInView);
  useEffect(() => {
    inViewRef.current = onInView;
  });

  const post = useCallback((type: "play" | "pause") => frame.current?.contentWindow?.postMessage({ type, "x-tiktok-player": true }, TIKTOK), [frame]);
  const follow = useCallback(() => {
    const away = offScreen.current || document.visibilityState === "hidden";
    if (away && playing.current) {
      heldByUs.current = true;
      post("pause");
    } else if (!away && heldByUs.current) {
      heldByUs.current = false;
      post("play");
    }
  }, [post]);

  useEffect(() => {
    if (!mounted) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== TIKTOK || event.source !== frame.current?.contentWindow) return;
      const data = event.data as { type?: string; value?: unknown } | null;
      if (data === null || typeof data !== "object") return; // TikTok also posts plain text for its own statistics
      if (data.type === "onPlayerReady") {
        ready.current = true;
        setShown(true);
        setLate(false);
      } else if (data.type === "onStateChange") {
        playing.current = data.value === 1;
        if (data.value === 1) {
          setShown(true);
          setLate(false);
          follow(); // it may have finished loading after the visitor moved on
        }
      } else if (data.type === "onPlayerError") {
        const value = data.value as { errorCode?: number } | number | null;
        if (isFatalError(typeof value === "number" ? value : value?.errorCode)) setFailed(true);
      }
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", follow);
    const timer = window.setTimeout(() => {
      if (!ready.current) setLate(true);
    }, READY_TIMEOUT_MS);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", follow);
      window.clearTimeout(timer);
    };
  }, [mounted, frame, follow]);

  // Watch the player's position only while it could still start, or is there.
  useEffect(() => {
    const node = box.current;
    if (!node || (!mayAutoStart && !mounted)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= START_RATIO) {
          offScreen.current = false;
          if (mayAutoStart) inViewRef.current();
        } else if (entry.intersectionRatio < STOP_RATIO) {
          offScreen.current = true;
        }
        follow();
      },
      { threshold: [0, STOP_RATIO, START_RATIO] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [box, mayAutoStart, mounted, follow]);

  return { shown: shown && !failed, late, failed };
}
