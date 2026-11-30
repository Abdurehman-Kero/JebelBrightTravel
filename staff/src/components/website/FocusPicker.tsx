"use client";

import Image from "next/image";
import type { KeyboardEvent, PointerEvent } from "react";
import { pictureUrl, type Img, type WebsiteLabels } from "./types";

/**
 * Tap the photo to say which part must stay visible when the website crops it into a tile (a gallery photo, a tour card); the arrow
 * keys move the point too. The words are the gallery's ("Main subject", "In a tile"): they fit every photo that gets cropped.
 */
export function FocusPicker({ image, x, y, onChange, labels }: { image: Img; x: number; y: number; onChange: (x: number, y: number) => void; labels: WebsiteLabels }) {
  const g = labels.website.gallery;
  const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onChange(clamp(((event.clientX - box.left) / box.width) * 100), clamp(((event.clientY - box.top) / box.height) * 100));
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 3;
    const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const delta = move[event.key];
    if (!delta) return;
    event.preventDefault();
    onChange(clamp(x + delta[0]), clamp(y + delta[1]));
  };
  return (
    <div>
      <p className="text-sm font-semibold text-navy">{g.focus}</p>
      <p className="text-sm text-ink-muted">{g.focusHelp}</p>
      <div className="mt-2 flex flex-wrap items-start gap-4">
        <div role="application" tabIndex={0} aria-label={g.focus} onPointerDown={point} onKeyDown={key} className="relative inline-block max-w-full cursor-crosshair touch-none overflow-hidden rounded-xl ring-1 ring-line focus-visible:ring-2 focus-visible:ring-sky">
          <Image src={pictureUrl(image.key)} alt="" width={image.width} height={image.height} unoptimized draggable={false} className="max-h-64 w-auto max-w-full select-none" />
          <span aria-hidden="true" className="pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-sky/40 shadow-pop" style={{ left: `${x}%`, top: `${y}%` }} />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">{g.tile}</p>
          <div className="size-24 overflow-hidden rounded-xl ring-1 ring-line">
            <Image src={pictureUrl(image.key)} alt="" width={image.width} height={image.height} unoptimized className="size-full object-cover" style={{ objectPosition: `${x}% ${y}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
