"use client";

import { useEffect, useRef, useState } from "react";
import { Hand } from "lucide-react";

/**
 * The map's frame. The page keeps the scroll until the visitor taps or clicks the map (a map that grabs every swipe and wheel turn would trap
 * the page); then it is the real Google map, which zooms in and out and moves. A tap anywhere else, or Escape, gives the scroll back.
 */
export function MapFrame({ src, title, hint }: { src: string; title: string; hint: string }) {
  const [active, setActive] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setActive(false);
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setActive(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);

  return (
    <div ref={box} className="relative">
      <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className={`block h-64 w-full border-0 sm:h-80 lg:h-[26rem] ${active ? "" : "pointer-events-none"}`} />
      {!active && (
        <button type="button" onClick={() => setActive(true)} aria-label={hint} className="absolute inset-0 z-10 flex cursor-pointer items-end justify-center p-3 pb-[3.75rem] sm:items-start sm:pb-3 sm:pt-4">
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold text-navy shadow-pop ring-1 ring-line">
            <Hand className="size-4 text-sky-700" aria-hidden="true" />
            {hint}
          </span>
        </button>
      )}
    </div>
  );
}
