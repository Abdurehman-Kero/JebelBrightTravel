"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Maximize, Minimize, X } from "lucide-react";
import { btn, flipRtl } from "@/components/ui/styles";
import type { ExplorerLabels, ExplorerPhoto } from "./GalleryExplorer";
import { button, pill } from "./lens/LensHud";

const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
/** The round white buttons beside the photo. */
const side = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-card ring-1 ring-black/5 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-sky-700 sm:size-12";

type Props = {
  /** The photos the arrows and the filmstrip walk through, in order. */
  photos: ExplorerPhoto[];
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  labels: ExplorerLabels;
  requestHref: string;
  rtl: boolean;
};

/**
 * The photo viewer, in the gallery canvas's own style: a light surface, the photo as one large rounded card at its true
 * shape, floating white pills for the counter, full screen and close, the caption with "Plan a trip like this" on a white
 * card, and a filmstrip of small cards. A full-window <dialog> (Esc closes; focus returns to what opened it); previous
 * and next with the buttons, arrow keys or a swipe; real full screen with the button or the F key (hidden where the
 * browser has none, such as iPhone Safari, where the viewer already fills the screen). Only the photo on show and a few
 * thumbnails around it are rendered, so a large gallery stays light.
 */
export function GalleryViewer({ photos, openId, onOpenChange, labels, requestHref, rtl }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const currentThumb = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const index = openId ? photos.findIndex((p) => p.id === openId) : -1;
  const current = index >= 0 ? photos[index] : null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (openId && !element.open) {
      element.showModal();
      // The dialog would focus its first button (full screen); Close is the first thing a keyboard user may want.
      closeButton.current?.focus();
    }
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

  // The photo card keeps the photo's own shape and is as large as the space allows: as wide as the stage, or as tall,
  // whichever comes first (container units of the stage).
  const ratio = current ? current.image.width / current.image.height : 1;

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
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-surface p-0 text-navy backdrop:bg-surface open:animate-viewer-in"
    >
      {current && (
        <div ref={stage} className="flex h-dvh w-full flex-col bg-surface">
          <div className="flex items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
            <div className={pill}>
              <p className="px-3 text-sm font-semibold text-navy" dir="ltr">
                {fill(labels.position, { n: index + 1, m: photos.length })}
              </p>
              <span className="me-1 hidden rounded-full bg-sky px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-navy sm:inline-block">{current.categoryLabel}</span>
            </div>
            <div className={pill}>
              {typeof document !== "undefined" && document.fullscreenEnabled && (
                <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen} title={fullscreen ? labels.exitFullscreen : labels.fullscreen} className={button}>
                  {fullscreen ? <Minimize className="size-4" aria-hidden="true" /> : <Maximize className="size-4" aria-hidden="true" />}
                </button>
              )}
              <button ref={closeButton} type="button" onClick={() => onOpenChange(null)} aria-label={labels.close} title={labels.close} className={button}>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y px-3 py-3 [container-type:size] sm:px-20 sm:py-4"
            onPointerDown={(event) => (swipeFrom.current = event.clientX)}
            onPointerUp={(event) => {
              if (swipeFrom.current === null) return;
              const dx = event.clientX - swipeFrom.current;
              swipeFrom.current = null;
              if (Math.abs(dx) > 60) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
            }}
          >
            <div className="grid size-full place-items-center">
              <figure
                key={current.id}
                className="relative animate-photo-in overflow-hidden rounded-3xl bg-white shadow-pop ring-1 ring-black/5"
                style={{ aspectRatio: `${current.image.width} / ${current.image.height}`, width: `min(100cqw, ${(ratio * 100).toFixed(3)}cqh)` }}
              >
                <Image src={current.image} alt={current.title} fill sizes="(min-width: 1024px) 80vw, 100vw" className="object-cover" />
              </figure>
            </div>
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={`${side} start-4 sm:start-5`}>
              <ChevronLeft className={`size-6 ${flipRtl}`} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className={`${side} end-4 sm:end-5`}>
              <ChevronRight className={`size-6 ${flipRtl}`} aria-hidden="true" />
            </button>
          </div>

          <div className="px-3 sm:px-5">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-3xl bg-white/90 p-3 ps-5 shadow-card ring-1 ring-black/5">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-sky px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-navy sm:hidden">{current.categoryLabel}</span>
                <p className="mt-1 text-lg font-bold leading-snug text-navy sm:mt-0">{current.title}</p>
              </div>
              <Link href={`${requestHref}?service=${current.service}`} className={`${btn("accent")} w-full shrink-0 sm:w-auto`}>
                {labels.ask}
                <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ul aria-label={labels.thumbs} className="scrollbar-none mx-auto flex w-fit max-w-full gap-2 overflow-x-auto px-3 pb-3 pt-3 sm:px-5 sm:pb-4">
            {photos.map((photo, i) =>
              Math.abs(i - index) > 8 ? null : (
                <li key={photo.id} className="shrink-0 py-1">
                  <button
                    ref={i === index ? currentThumb : undefined}
                    type="button"
                    onClick={() => onOpenChange(photo.id)}
                    aria-label={photo.title}
                    aria-current={i === index ? "true" : undefined}
                    className="relative block h-14 w-20 overflow-hidden rounded-xl bg-white opacity-70 shadow-card ring-2 ring-white transition hover:opacity-100 aria-[current]:-translate-y-0.5 aria-[current]:opacity-100 aria-[current]:ring-sky sm:h-16 sm:w-24"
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
