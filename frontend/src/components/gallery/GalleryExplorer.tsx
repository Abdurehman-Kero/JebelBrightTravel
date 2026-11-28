"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { Check, ZoomIn } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryViewer } from "./GalleryViewer";

export type ExplorerPhoto = { id: string; image: StaticImageData; title: string; category: string; categoryLabel: string; service: string; position: string };

export type ExplorerLabels = {
  filters: string;
  all: string;
  featuredTitle: string;
  featuredSubtitle: string;
  allTitle: string;
  allSubtitle: string;
  browseTitle: string;
  browseSubtitle: string;
  open: string; // "Open photo: {title}"
  close: string;
  prev: string;
  next: string;
  position: string; // "Photo {n} of {m}"
  ask: string;
  empty: string;
  fullscreen: string;
  exitFullscreen: string;
  thumbs: string;
};

type Props = {
  photos: ExplorerPhoto[];
  featuredIds: string[];
  categories: { id: string; label: string; count: number }[];
  labels: ExplorerLabels;
  /** Where "Plan a trip like this" goes; the photo's service is added as ?service=. */
  requestHref: string;
  rtl: boolean;
};

const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

/**
 * The gallery page body: a mosaic of featured photos on a light background, album cards that filter the grid, a masonry of
 * every photo, and the viewer (GalleryViewer). All photos are in the page HTML, so they show, and are indexed, without
 * JavaScript; the script only filters and opens the viewer. No scroll listeners and no blur: tiles move with CSS hover only.
 */
export function GalleryExplorer({ photos, featuredIds, categories, labels, requestHref, rtl }: Props) {
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = filter === "all" ? photos : photos.filter((p) => p.category === filter);
  const featured = featuredIds.map((id) => photos.find((p) => p.id === id)).filter((p): p is ExplorerPhoto => Boolean(p));
  const albums = [
    { id: "all", label: labels.all, count: photos.length, cover: featured[0] ?? photos[0] },
    ...categories.map((c) => ({ ...c, cover: photos.find((p) => p.category === c.id) ?? photos[0] })),
  ];

  const tile = (p: ExplorerPhoto, className: string, sizes: string, mosaic: boolean) => (
    <button
      key={p.id}
      type="button"
      onClick={() => setOpenId(p.id)}
      aria-label={fill(labels.open, { title: p.title })}
      className={`group relative block w-full overflow-hidden rounded-3xl bg-navy text-start shadow-card ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1 hover:shadow-pop focus-visible:-translate-y-1 ${className}`}
    >
      {mosaic ? (
        <Image src={p.image} alt="" fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: p.position }} />
      ) : (
        <Image src={p.image} alt="" sizes={sizes} className="h-auto w-full transition-transform duration-700 group-hover:scale-105" />
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-navy-950/85 via-navy-950/35 to-transparent p-3 pt-14 text-white sm:p-4 sm:pt-16">
        <span className="min-w-0">
          <span className="mb-1 inline-block rounded-full bg-sky px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy">{p.categoryLabel}</span>
          <span className="block text-sm font-semibold leading-snug sm:text-base">{p.title}</span>
        </span>
        <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-white/15 sm:grid transition-colors group-hover:bg-sky group-hover:text-navy">
          <ZoomIn className="size-4" />
        </span>
      </span>
    </button>
  );

  return (
    <>
      {/* Featured moments: the earlier light look (white background, soft cards). */}
      <section aria-labelledby="featured-title" className="py-14 sm:py-20">
        <div className="page-container">
          <SectionHeading id="featured-title" title={labels.featuredTitle} subtitle={labels.featuredSubtitle} />
          <div className="mt-10 grid auto-rows-[10.5rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 md:grid-cols-4">
            {featured.slice(0, 5).map((p, i) =>
              tile(p, i === 0 ? "col-span-2 row-span-2 md:col-span-2" : "", i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw", true),
            )}
          </div>
        </div>
      </section>

      <section id="photos" aria-labelledby="photos-title" className="scroll-mt-24 bg-surface py-16 sm:py-24">
        <div className="page-container">
          <SectionHeading id="photos-title" title={labels.browseTitle} subtitle={labels.browseSubtitle} />
          {/* Albums: a card per category with its first photo; one tap filters the grid below. */}
          <div
            role="group"
            aria-label={labels.filters}
            className="scrollbar-none -mx-4 mt-8 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] lg:overflow-visible lg:px-0"
          >
            {albums.map((a) => {
              const active = filter === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(a.id)}
                  className={`group relative aspect-[4/3] w-36 shrink-0 snap-start overflow-hidden rounded-2xl text-start ring-2 transition-all sm:w-44 lg:w-auto ${active ? "shadow-pop ring-sky" : "ring-transparent hover:ring-sky/50"}`}
                >
                  {a.cover && (
                    <Image src={a.cover.image} alt="" fill sizes="(min-width: 1024px) 16vw, 180px" className="object-cover transition-transform duration-500 group-hover:scale-110" style={{ objectPosition: a.cover.position }} />
                  )}
                  <span aria-hidden="true" className={`absolute inset-0 transition-colors ${active ? "bg-navy-950/45" : "bg-navy-950/55 group-hover:bg-navy-950/40"}`} />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-white">
                    <span className="font-bold leading-tight">{a.label}</span>
                    <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold" dir="ltr">
                      {active && <Check className="size-3" aria-hidden="true" />}
                      {a.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <h3 className="mt-14 text-2xl font-bold text-navy sm:text-3xl">{labels.allTitle.replace(/\*/g, "")}</h3>
          <p className="mt-1 text-ink-muted">{labels.allSubtitle}</p>
          {visible.length === 0 ? (
            <p className="mt-10 text-ink-muted">{labels.empty}</p>
          ) : (
            <ul className="mt-8 columns-2 gap-3 sm:gap-4 lg:columns-3 [&>li]:mb-3 sm:[&>li]:mb-4 [&>li]:break-inside-avoid">
              {visible.map((p) => (
                <li key={p.id}>{tile(p, "", "(min-width: 1024px) 33vw, 50vw", false)}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <GalleryViewer photos={visible} openId={openId} onOpenChange={setOpenId} labels={labels} requestHref={requestHref} rtl={rtl} />
    </>
  );
}
