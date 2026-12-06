import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";

// From tablet width every player is wide, whatever the video's shape (owner request). An upright video then stands whole in the middle of
// it, nothing cut off, and its sides carry a soft copy of the cover instead of an empty dark strip. On phones its player is upright.

/** Where the picture of a player goes: all of it, or (an upright video in a wide player) an upright strip in its middle. */
export function VideoStage({ upright, children }: { upright: boolean; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex justify-center">
      <div className={`relative h-full w-full overflow-hidden ${upright ? "md:aspect-[9/16] md:w-auto" : ""}`}>{children}</div>
    </div>
  );
}

/**
 * The sides of an upright video in a wide player. A tiny copy of the cover, stretched, is soft by itself: no blur filter is needed. It asks
 * for its own small size (not a `sizes` list), so the browser cannot use the sharp copy it already has instead.
 */
export function SoftSides({ cover }: { cover: StaticImageData }) {
  return (
    <span aria-hidden="true" className="absolute inset-0 hidden md:block">
      <Image src={cover} alt="" width={24} height={Math.max(1, Math.round((24 * cover.height) / cover.width))} className="size-full object-cover opacity-50" />
    </span>
  );
}
