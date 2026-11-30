"use client";

import { useState, useSyncExternalStore } from "react";
import { AlbumBrowser, FeaturedMoments, type Category, type ExplorerLabels, type ExplorerPhoto } from "./GalleryExplorer";
import { GalleryViewer } from "./GalleryViewer";
import { lensSupported } from "./lens/engine";
import { LensGallery } from "./lens/LensGallery";
import type { LensLabels } from "./lens/LensHud";

const subscribeNever = () => () => {};

type Props = {
  photos: ExplorerPhoto[];
  featuredIds: string[];
  categories: Category[];
  labels: ExplorerLabels;
  lens: LensLabels;
  /** Where "Plan a trip like this" goes; the photo's service is added as ?service=. */
  requestHref: string;
  rtl: boolean;
};

/**
 * The body of the gallery page: the light "Featured moments" mosaic, then the lens canvas (drag, zoom, bend), and one viewer
 * for both. Where WebGL 2 is missing, or JavaScript is off, the plain album browser takes the canvas's place; it is also in
 * the page HTML inside <noscript>, so every photo is there for search engines and for people without scripts.
 */
export function GalleryShell({ photos, featuredIds, categories, labels, lens, requestHref, rtl }: Props) {
  // What the browser can do is read, not guessed: the page is built for "yes" (so nothing jumps) and corrected on the client.
  const canLens = useSyncExternalStore(subscribeNever, lensSupported, () => true);
  const [failed, setFailed] = useState(false);
  const plain = !canLens || failed;
  const [viewer, setViewer] = useState<{ id: string; list: ExplorerPhoto[] } | null>(null);

  const open = (id: string, list: ExplorerPhoto[]) => setViewer({ id, list });
  const browser = <AlbumBrowser photos={photos} categories={categories} labels={labels} onOpen={open} />;

  return (
    <>
      <FeaturedMoments photos={photos} featuredIds={featuredIds} labels={labels} onOpen={open} />
      {plain ? (
        browser
      ) : (
        <>
          <LensGallery photos={photos} featuredIds={featuredIds} categories={categories} labels={labels} lens={lens} onOpen={open} onUnsupported={() => setFailed(true)} />
          <noscript>{browser}</noscript>
        </>
      )}
      <GalleryViewer
        photos={viewer?.list ?? photos}
        openId={viewer?.id ?? null}
        onOpenChange={(id) => setViewer((current) => (id ? { id, list: current?.list ?? photos } : null))}
        labels={labels}
        requestHref={requestHref}
        rtl={rtl}
      />
    </>
  );
}
