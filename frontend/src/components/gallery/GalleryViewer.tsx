"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Maximize, Minimize, X } from "lucide-react";
import { btn, flipRtl } from "@/components/ui/styles";
import type { ExplorerLabels, ExplorerPhoto } from "./GalleryExplorer";

const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
const iconButton = "grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-sky";

type Props = {
  /** The photos of the current filter, in order. */
  photos: ExplorerPhoto[];
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  labels: ExplorerLabels;
  requestHref: string;
  rtl: boolean;
};

/**
 * The photo viewer: a full-window <dialog> (Esc closes; focus returns to the tapped photo) with a big picture, the
 * caption, a filmstrip to jump around, previous/next (buttons, arrow keys, or a swipe) and a real full-screen mode
 * (the button or the F key; hidden where the browser has none, such as iPhone Safari, where the viewer already fills the screen).
 * Only the photo on show and a few thumbnails around it are rendered, so a large gallery stays light.
 */
export function GalleryViewer({ photos, openId, onOpenChange, labels, requestHref, rtl }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const currentThumb = useRef<HTMLButtonElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const index = openId ? photos.findIndex((p) => p.id === openId) : -1;
  const current = index >= 0 ? photos[index] : null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (openId && !element.open) element.showModal();
    if (!openId && element.open) element.close();
  }, [openId]);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useEffect(() => {
    currentThumb.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [openId]);

  const go = (step: number) => {
    if (photos.length > 0) onOpenChange(photos[(index + step + photos.length) % photos.length].id);
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.current?.requestFullscreen?.().catch(() => {});
  };

  return (
    <dialog
      ref={dialog}
      onClose={() => {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        onOpenChange(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(rtl ? -1 : 1);
        if (event.key === "ArrowLeft") go(rtl ? 1 : -1);
        if (event.key === "f" || event.key === "F") toggleFullscreen();
      }}
      aria-label={current?.title}
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-navy-950 p-0 text-white backdrop:bg-navy-950"
    >
      {current && (
        <div ref={stage} className="flex h-dvh w-full flex-col bg-navy-950">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <p className="text-sm font-semibold text-on-navy" dir="ltr">
              {fill(labels.position, { n: index + 1, m: photos.length })}
            </p>
            <div className="flex gap-2">
              {typeof document !== "undefined" && document.fullscreenEnabled && (
                <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen} title={fullscreen ? labels.exitFullscreen : labels.fullscreen} className={iconButton}>
                  {fullscreen ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
                </button>
              )}
              <button type="button" onClick={() => onOpenChange(null)} aria-label={labels.close} className={iconButton}>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y"
            onPointerDown={(event) => (swipeFrom.current = event.clientX)}
            onPointerUp={(event) => {
              if (swipeFrom.current === null) return;
              const dx = event.clientX - swipeFrom.current;
              swipeFrom.current = null;
              if (Math.abs(dx) > 60) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
            }}
          >
            <Image key={current.id} src={current.image} alt={current.title} fill sizes="100vw" className="object-contain" />
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={`${iconButton} absolute start-3 top-1/2 -translate-y-1/2 bg-navy-950/60 sm:start-6 sm:size-14`}>
              <ChevronLeft className={`size-6 ${flipRtl}`} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className={`${iconButton} absolute end-3 top-1/2 -translate-y-1/2 bg-navy-950/60 sm:end-6 sm:size-14`}>
              <ChevronRight className={`size-6 ${flipRtl}`} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky">{current.categoryLabel}</p>
              <p className="text-lg font-bold leading-snug">{current.title}</p>
            </div>
            <Link href={`${requestHref}?service=${current.service}`} className={`${btn("accent")} shrink-0`}>
              {labels.ask}
              <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
            </Link>
          </div>

          <ul aria-label={labels.thumbs} className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-4 pt-3 sm:px-6">
            {photos.map((photo, i) =>
              Math.abs(i - index) > 8 ? null : (
                <li key={photo.id} className="shrink-0">
                  <button
                    ref={i === index ? currentThumb : undefined}
                    type="button"
                    onClick={() => onOpenChange(photo.id)}
                    aria-label={photo.title}
                    aria-current={i === index ? "true" : undefined}
                    className="relative block h-14 w-20 overflow-hidden rounded-lg opacity-60 ring-2 ring-transparent transition hover:opacity-100 aria-[current]:opacity-100 aria-[current]:ring-sky sm:h-16 sm:w-24"
                  >
                    <Image src={photo.image} alt="" fill sizes="96px" className="object-cover" style={{ objectPosition: photo.position }} />
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </dialog>
  );
}
