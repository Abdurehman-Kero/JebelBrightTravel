// The picture sheet (atlas): every photo, cropped to a card, side by side in one texture. Pure sums here; engine.ts draws into it.

import type { StaticImageData } from "next/image";

export type AtlasSpec = {
  /** Tiles across and down. */
  cols: number;
  rows: number;
  tileW: number;
  tileH: number;
  width: number;
  height: number;
};

/** Cards are 4:3. */
export const TILE_ASPECT = 3 / 4;
/** The most detail a card ever needs is about 480 px: it is 220 px wide at 100% and 440 at the 200% limit (the screen shows more on dense displays, but the photo opens full-size in the viewer). */
export const TILE_WIDTH = 480;

/** The layout of the sheet for `count` photos: nearly square, with tiles shrunk only when the graphics card's texture limit demands it. */
export function atlasSpec(count: number, maxTextureSize: number, wantedWidth = TILE_WIDTH): AtlasSpec {
  const cols = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, count) * TILE_ASPECT)));
  const rows = Math.max(1, Math.ceil(count / cols));
  // Whole multiples of 4 keep the rows of pixels aligned.
  const tileW = Math.max(64, Math.floor(Math.min(wantedWidth, Math.floor(maxTextureSize / cols), Math.floor(maxTextureSize / (rows * TILE_ASPECT))) / 4) * 4);
  const tileH = Math.round(tileW * TILE_ASPECT);
  return { cols, rows, tileW, tileH, width: cols * tileW, height: rows * tileH };
}

/** The part of a picture that fills a card (like CSS object-fit: cover with object-position, "50% 30%"). */
export function coverRect(imageW: number, imageH: number, tileW: number, tileH: number, position: string) {
  const [px = 50, py = 50] = position.split(/\s+/).map((part) => {
    const value = Number.parseFloat(part);
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;
  });
  const scale = Math.max(tileW / imageW, tileH / imageH);
  const sw = tileW / scale;
  const sh = tileH / scale;
  return { sx: (imageW - sw) * (px / 100), sy: (imageH - sh) * (py / 100), sw, sh };
}

/** The address of a photo from the site's own image service (AVIF or WebP, cached), at a width the service allows. */
export function photoUrl(image: StaticImageData, width = 640): string {
  return `/_next/image?url=${encodeURIComponent(image.src)}&w=${width}&q=75`;
}
