"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion, useSaveData } from "@/components/home/motion-prefs";
import type { Category, ExplorerLabels, ExplorerPhoto, OpenPhoto } from "../GalleryExplorer";
import { photoUrl } from "./atlas";
import { LensEngine } from "./engine";
import { noFilter, selectPhotos, type LensFilter } from "./lens-filter";
import { LensHud, type LensLabels } from "./LensHud";
import { LensToolbar } from "./LensToolbar";

type Props = {
  photos: ExplorerPhoto[];
  featuredIds: string[];
  categories: Category[];
  labels: ExplorerLabels;
  lens: LensLabels;
  onOpen: OpenPhoto;
  /** WebGL turned out not to work (or the card was lost): the page shows the plain album browser instead. */
  onUnsupported: () => void;
};

/**
 * The gallery as a canvas you can drag, zoom and bend with a lens (see lens/engine.ts for how it is drawn). This component
 * holds what the visitor chose (search, albums, sort, loop, lens, zoom, expanded) and tells the engine; clicking a card
 * opens the same viewer as the rest of the gallery. The photos are also a plain list for keyboards and screen readers.
 */
export function LensGallery({ photos, featuredIds, categories, labels, lens: text, onOpen, onUnsupported }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<LensEngine | null>(null);
  const reduceMotion = useReducedMotion();
  const saveData = useSaveData();

  const [filter, setFilter] = useState<LensFilter>(noFilter);
  const [loop, setLoop] = useState(true);
  const [lensAmount, setLensAmount] = useState(50);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [hint, setHint] = useState(true);

  const visible = useMemo(() => selectPhotos(photos, featuredIds, filter), [photos, featuredIds, filter]);
  const visibleIds = useMemo(() => visible.map((photo) => photo.id), [visible]);

  // The engine's callbacks always read the latest values through this, so it is created once.
  const latest = useRef({ visible, visibleIds, lensAmount, loop, reduceMotion, onOpen, onUnsupported });
  useEffect(() => {
    latest.current = { visible, visibleIds, lensAmount, loop, reduceMotion, onOpen, onUnsupported };
  });

  const open = useCallback(
    (id: string) => {
      const { visible: list, onOpen: openPhoto } = latest.current;
      openPhoto(id, list);
    },
    [],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    // The engine starts, and the photos start downloading, only when the canvas is about a screen away: a visitor who opens
    // the page to see the featured photos or the trips does not pay for the whole gallery first (71 photos are about 2 MB).
    let stop: (() => void) | undefined;
    const start = () => {
      const created = LensEngine.create(
        element,
        photos.map((photo) => ({ id: photo.id, url: photoUrl(photo.image, saveData ? 384 : 640), position: photo.position })),
        {
          onPick: (id) => latest.current.onOpen(id, latest.current.visible),
          onZoom: (zoom) => setZoomPercent(Math.round(zoom * 100)),
          onFirstUse: () => setHint(false),
          onLost: () => latest.current.onUnsupported(),
        },
        { reducedMotion: latest.current.reduceMotion, saveData },
      );
      if (!created) {
        latest.current.onUnsupported();
        return;
      }
      engine.current = created;
      // Phones start further out, so a few cards show at once; 100% stays the size the reset button returns to.
      created.setZoom(window.innerWidth < 640 ? 0.6 : 1, false);
      created.setLens(latest.current.lensAmount / 100);
      created.setLoop(latest.current.loop);
      created.setVisible(latest.current.visibleIds);
      const observer = new ResizeObserver(() => created.resize());
      observer.observe(element);
      const visibility = new IntersectionObserver(() => created.redraw(), { threshold: [0, 0.25, 0.5, 0.75, 1] });
      visibility.observe(element);
      stop = () => {
        observer.disconnect();
        visibility.disconnect();
        created.destroy();
        engine.current = null;
      };
    };
    const approach = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        approach.disconnect();
        start();
      },
      { rootMargin: "700px 0px" },
    );
    approach.observe(element);
    return () => {
      approach.disconnect();
      stop?.();
    };
    // The photos and the connection hint are fixed for the life of the page; everything else reaches the engine through `latest` and the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => engine.current?.setVisible(visibleIds), [visibleIds]);
  useEffect(() => engine.current?.setLoop(loop), [loop]);
  useEffect(() => engine.current?.setLens(lensAmount / 100), [lensAmount]);
  useEffect(() => engine.current?.setReducedMotion(reduceMotion), [reduceMotion]);

  // Full screen: the browser's own where it exists (`native`), otherwise the gallery simply fills the window (`fallback`;
  // iPhone Safari has no element full screen).
  const [native, setNative] = useState(false);
  const [fallback, setFallback] = useState(false);
  const expanded = native || fallback;
  useEffect(() => {
    const sync = () => setNative(document.fullscreenElement === container.current);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setFallback(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  const toggleExpanded = () => {
    const element = container.current;
    if (!element) return;
    if (native) document.exitFullscreen().catch(() => {});
    else if (fallback) setFallback(false);
    else if (document.fullscreenEnabled && element.requestFullscreen) element.requestFullscreen().catch(() => setFallback(true));
    else setFallback(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return; // keys inside the controls keep their own meaning
    const run = engine.current;
    if (!run) return;
    const step = event.shiftKey ? 240 : 80;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) run.panBy(...moves[event.key]!);
    else if (event.key === "+" || event.key === "=") run.zoomBy(1.25);
    else if (event.key === "-" || event.key === "_") run.zoomBy(0.8);
    else if (event.key === "0") run.setZoom(1);
    else if (event.key === "Enter" || event.key === " ") {
      const id = run.pickCenter();
      if (id) open(id);
    } else return;
    event.preventDefault();
    setHint(false);
  };

  const shuffle = () => setFilter((current) => ({ ...current, sort: "random", seed: current.seed + 1 }));

  return (
    <section id="photos" aria-labelledby="lens-title" className="scroll-mt-24 bg-surface py-14 sm:py-20">
      <div className="page-container">
        <div inert={expanded}>
          <LensToolbar labels={text} count={visible.length} categories={categories} filter={filter} onChange={setFilter} />
        </div>

        <div
          ref={container}
          className={
            expanded
              ? "fixed inset-0 z-50 h-dvh w-dvw overflow-hidden bg-surface"
              : "relative mt-6 h-[min(72svh,46rem)] min-h-[26rem] overflow-hidden rounded-3xl bg-surface shadow-pop ring-1 ring-line"
          }
        >
          <div
            tabIndex={0}
            role="application"
            aria-label={text.canvasLabel}
            onKeyDown={onKeyDown}
            className="absolute inset-0 outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky"
          >
            <canvas ref={canvas} className="block size-full touch-none select-none" />
          </div>

          <LensHud
            labels={text}
            featuredOnly={filter.featuredOnly}
            onFeaturedOnly={(value) => setFilter((current) => ({ ...current, featuredOnly: value }))}
            loop={loop}
            onLoop={() => setLoop((value) => !value)}
            onShuffle={shuffle}
            lens={lensAmount}
            onLens={setLensAmount}
            zoomPercent={zoomPercent}
            onZoomIn={() => engine.current?.zoomBy(1.25)}
            onZoomOut={() => engine.current?.zoomBy(0.8)}
            onZoomReset={() => engine.current?.setZoom(1)}
            expanded={expanded}
            onExpand={toggleExpanded}
          />

          {hint && visible.length > 0 && (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto w-fit max-w-[90%] rounded-full bg-navy-950/75 px-4 py-2 text-center text-sm font-semibold text-white">{text.hint}</p>
          )}
          {visible.length === 0 && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div>
                <p className="text-lg font-semibold text-navy">{text.noMatch}</p>
                <button type="button" onClick={() => setFilter({ ...noFilter, sort: filter.sort, seed: filter.seed })} className="mt-4 min-h-11 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
                  {text.clear}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* The same photos as a plain list: for keyboards and screen readers, which cannot use a canvas. */}
        <ul aria-label={labels.thumbs} className="sr-only">
          {visible.map((photo) => (
            <li key={photo.id}>
              <button type="button" data-id={photo.id} onClick={() => open(photo.id)}>
                {photo.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
