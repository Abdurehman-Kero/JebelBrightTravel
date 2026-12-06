"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

const ORIGIN = "https://www.youtube-nocookie.com";

/** Where the sound starts rising from (of 100). */
const QUIET = 6;

/** YouTube player states reported through the embed. */
export const YT = { ended: 0, playing: 1, paused: 2, buffering: 3 } as const;

export type PlayerControls = {
  command: (func: string, args?: unknown[]) => void;
  /** Unmute and raise the volume from quiet to full. */
  fadeIn: (ms?: number) => void;
  /** Turn the volume down to quiet, ready to rise again. */
  hush: () => void;
};

/**
 * Minimal remote control for a YouTube embed, using the embed's own message channel (the URL needs
 * `enablejsapi=1`). It replaces YouTube's separate iframe_api script, so nothing extra is downloaded.
 * `onState` is called once for every change of the player state (playing, paused, ended...).
 * `listen` must be called when the iframe has loaded.
 */
export function useYouTubePlayer(frame: RefObject<HTMLIFrameElement | null>, onState?: (state: number, player: PlayerControls) => void) {
  const [state, setState] = useState<number>(-1);
  const [muted, setMuted] = useState<boolean | null>(null);
  const ramp = useRef<ReturnType<typeof setInterval>>(undefined);
  const lastState = useRef(-1);
  const listenTimer = useRef<ReturnType<typeof setInterval>>(undefined);
  const onStateRef = useRef(onState);
  useEffect(() => {
    onStateRef.current = onState;
  });

  const post = useCallback(
    (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), ORIGIN),
    [frame],
  );
  const command = useCallback((func: string, args: unknown[] = []) => post({ event: "command", func, args }), [post]);

  /**
   * Start receiving state messages (call from the iframe's onLoad). The embed can miss the first request while it
   * is still starting, so the request is repeated every second, for up to 20 seconds, until it answers.
   */
  const listen = useCallback(() => {
    clearInterval(listenTimer.current);
    const ask = () => post({ event: "listening", id: 1, channel: "widget" });
    let tries = 0;
    ask();
    listenTimer.current = setInterval(() => {
      if (++tries > 20) clearInterval(listenTimer.current);
      else ask();
    }, 1000);
  }, [post]);

  /**
   * Unmute and raise the volume from quiet to full, slowly at first and faster later, so the voice
   * "grows" into the room instead of starting at full volume.
   */
  const fadeIn = useCallback((ms = 7000) => {
    const from = QUIET;
    const to = 100;
    clearInterval(ramp.current);
    command("setVolume", [from]);
    command("unMute");
    const started = performance.now();
    ramp.current = setInterval(() => {
      const t = Math.min(1, (performance.now() - started) / ms);
      command("setVolume", [Math.round(from + (to - from) * t * t)]);
      if (t >= 1) clearInterval(ramp.current);
    }, 250);
  }, [command]);

  const stopFade = useCallback(() => clearInterval(ramp.current), []);
  const hush = useCallback(() => {
    clearInterval(ramp.current);
    command("setVolume", [QUIET]);
  }, [command]);

  useEffect(() => {
    const change = (next: number) => {
      if (next === lastState.current) return;
      lastState.current = next;
      setState(next);
      onStateRef.current?.(next, { command, fadeIn, hush });
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      clearInterval(listenTimer.current); // it answered: stop asking
      let data: { event?: string; info?: unknown };
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      if (data.event === "onStateChange" && typeof data.info === "number") change(data.info);
      if (data.event === "infoDelivery" && data.info && typeof data.info === "object") {
        const info = data.info as { playerState?: number; muted?: boolean };
        if (typeof info.playerState === "number") change(info.playerState);
        if (typeof info.muted === "boolean") setMuted(info.muted);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      clearInterval(ramp.current);
      clearInterval(listenTimer.current);
    };
  }, [frame, command, fadeIn, hush]);

  return { state, muted, command, listen, fadeIn, stopFade };
}
