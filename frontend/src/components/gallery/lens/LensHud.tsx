"use client";

import { Aperture, Maximize, Minimize, Minus, Plus, Repeat, Shuffle } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type LensLabels = Dictionary["galleryPage"]["lens"];

type Props = {
  labels: LensLabels;
  featuredOnly: boolean;
  onFeaturedOnly: (value: boolean) => void;
  loop: boolean;
  onLoop: () => void;
  onShuffle: () => void;
  /** 0..100 */
  lens: number;
  onLens: (value: number) => void;
  /** 100 = the normal size. */
  zoomPercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  expanded: boolean;
  onExpand: () => void;
};

/** The floating white pill of the gallery (also used by the photo viewer, so both look like one thing). */
export const pill = "pointer-events-auto flex items-center gap-0.5 rounded-full bg-white/90 p-1 shadow-card ring-1 ring-black/5";
// A little smaller on a phone: both bars must fit a 360 px screen (the lens bar is the wider one).
export const button =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-sky-700 sm:h-10 sm:min-w-10 sm:px-3";
const toggled = "aria-pressed:bg-navy aria-pressed:text-white aria-pressed:hover:bg-navy-800";

/**
 * The floating pills over the canvas: view tabs, shuffle and loop on one side; the lens slider, zoom and expand on the
 * other. Solid-ish white (no blur or backdrop filter, see AGENTS.md), and they wrap onto two rows on a phone.
 */
export function LensHud({ labels, featuredOnly, onFeaturedOnly, loop, onLoop, onShuffle, lens, onLens, zoomPercent, onZoomIn, onZoomOut, onZoomReset, expanded, onExpand }: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
      <div className={pill}>
        <div role="group" aria-label={labels.view} className="flex items-center gap-0.5">
          <button type="button" aria-pressed={!featuredOnly} onClick={() => onFeaturedOnly(false)} className={`${button} ${toggled}`}>
            {labels.tabAll}
          </button>
          <button type="button" aria-pressed={featuredOnly} onClick={() => onFeaturedOnly(true)} className={`${button} ${toggled}`}>
            {labels.tabFeatured}
          </button>
        </div>
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <button type="button" onClick={onShuffle} aria-label={labels.shuffle} title={labels.shuffle} className={button}>
          <Shuffle className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{labels.shuffle}</span>
        </button>
        <button type="button" onClick={onLoop} aria-pressed={loop} aria-label={labels.loop} title={labels.loop} className={`${button} aria-pressed:bg-sky aria-pressed:text-navy aria-pressed:hover:bg-sky-300`}>
          <Repeat className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{labels.loop}</span>
        </button>
      </div>

      <div className={pill}>
        <label className="flex items-center gap-2 ps-2.5 pe-1 text-sm font-semibold text-navy sm:ps-3">
          <Aperture className="size-4 sm:hidden" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{labels.lens}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={lens}
            onChange={(event) => onLens(Number(event.target.value))}
            aria-valuetext={`${lens}%`}
            className="h-2 w-16 cursor-pointer accent-[var(--color-sky)] sm:w-28"
          />
          <span dir="ltr" className="hidden w-9 text-end text-sm font-semibold tabular-nums text-ink-muted sm:inline">
            {lens}%
          </span>
        </label>
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <button type="button" onClick={onZoomOut} aria-label={labels.zoomOut} title={labels.zoomOut} className={button}>
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onZoomReset} aria-label={labels.zoomReset} title={labels.zoomReset} className={`${button} w-11 px-0 tabular-nums sm:w-14`}>
          <span dir="ltr">{zoomPercent}%</span>
        </button>
        <button type="button" onClick={onZoomIn} aria-label={labels.zoomIn} title={labels.zoomIn} className={button}>
          <Plus className="size-4" aria-hidden="true" />
        </button>
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <button type="button" onClick={onExpand} aria-label={expanded ? labels.collapse : labels.expand} title={expanded ? labels.collapse : labels.expand} className={button}>
          {expanded ? <Minimize className="size-4" aria-hidden="true" /> : <Maximize className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
