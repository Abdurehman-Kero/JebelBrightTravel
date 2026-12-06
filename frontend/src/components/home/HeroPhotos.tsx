"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { HeroPhoto } from "@/content/hero-slides";
import { HeroShades } from "./HeroShades";
import { useReducedMotion, useSaveData } from "./motion-prefs";

type Props = {
  photos: readonly HeroPhoto[];
  /** How long each photo stays, the one-second crossfade into it included. */
  slideMs: number;
};

/**
 * The photos behind the home page's hero text, the only part of the hero that runs in the browser. They fill the whole hero
 * on every screen; on wide screens a navy shade on the start side keeps the text readable, the photo's subject stands
 * beside the text, and the end side stays bright.
 * One timer moves to the next photo every `slideMs`, with a one-second crossfade, and each photo keeps moving the whole
 * time it shows: a slow camera move that alternates between zooming in and out (owner request). No dots or progress bar.
 * Rotation stops for reduced motion, data saver, a hidden tab, and when the hero is off screen.
 */
export function HeroPhotos({ photos, slideMs }: Props) {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [warm, setWarm] = useState(false);
  const reduceMotion = useReducedMotion();
  const saveData = useSaveData();
  const rootRef = useRef<HTMLDivElement>(null);
  const fadeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The photos that have arrived. */
  const arrived = useRef(new Set<number>());

  const auto = !reduceMotion && !saveData;
  const running = auto && visible;
  const next = (index + 1) % photos.length;

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    // Load the next photo only once the page is idle, so it never competes with the first one.
    const warmTimer = setTimeout(() => setWarm(true), 1800);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(warmTimer);
      clearTimeout(fadeTimer.current);
    };
  }, []);

  const go = useCallback(
    (target: number) => {
      if (target === index) return;
      setPrev(index);
      setIndex(target);
      clearTimeout(fadeTimer.current);
      fadeTimer.current = setTimeout(() => setPrev(null), 1100); // just after the crossfade
    },
    [index],
  );

  // The only timer: it restarts after every change and stays off while the hero is not running.
  // It never changes to a photo that is still on its way: on a slow connection the current one stays a little longer.
  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout>;
    const change = () => {
      if (arrived.current.has(next)) go(next);
      else timer = setTimeout(change, 200);
    };
    timer = setTimeout(change, slideMs);
    return () => clearTimeout(timer);
  }, [running, next, slideMs, go]);

  // Always in the same order: a photo that is moved on the page would start its zoom again, with a visible jump.
  const mounted = [...new Set([index, ...(prev !== null ? [prev] : []), ...(warm && auto ? [next] : [])])].sort((a, b) => a - b);
  const playState = { animationPlayState: running ? "running" : "paused" } as const;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
    >
      {/* The new photo fades in on top of the old one, which stays solid underneath: the picture never dims half way.
          On wide screens the photos reach past the end edge of the screen, so their subject (in the middle of the picture)
          stands beside the text instead of behind it, while the picture still runs under the whole hero. */}
      <div className="absolute inset-0 isolate lg:-end-[18%]">
        {mounted.map((i) => {
          const p = photos[i];
          const active = i === index;
          const layer = active ? "z-[2] opacity-100 transition-opacity duration-1000 ease-in-out" : i === prev ? "z-[1] opacity-100" : "opacity-0";
          const focus = { "--focus": p.position, "--focus-wide": p.wide } as CSSProperties;
          return (
            <div key={p.id} className={`absolute inset-0 ${layer}`}>
              <div className={`absolute inset-0 ${auto && (active || i === prev) ? `will-change-transform ${i % 2 === 0 ? "motion-safe:animate-hero-in" : "motion-safe:animate-hero-out"}` : ""}`} style={playState}>
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 118vw, 100vw"
                  placeholder={i === 0 ? "blur" : "empty"}
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "low"}
                  onLoad={() => arrived.current.add(i)}
                  onError={() => arrived.current.add(i)}
                  className="object-cover [object-position:var(--focus)] lg:[object-position:var(--focus-wide)]"
                  style={focus}
                />
              </div>
            </div>
          );
        })}
      </div>
      <HeroShades />
    </div>
  );
}
