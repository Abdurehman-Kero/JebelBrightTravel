import { ArrowRight, MapPin } from "lucide-react";
import { flipRtl } from "@/components/ui/styles";
import { mapTarget } from "@/lib/map";
import { MapFrame } from "./MapFrame";

/**
 * The office on a real map (Google Maps in satellite view, embedded with its own marker), on every screen. A tap on the map makes it a live map
 * (zoom in and out, move), and the button "Open in Google Maps" opens the place there, with directions one tap away. The frame is lazy (the browser
 * loads it only when it is near the screen) and carries no script of ours beyond the small tap-to-use switch. Where the pin sits follows the
 * "Map link" saved in the Staff Portal (see `lib/map.ts`).
 */
export function OfficeMap({ title, openLabel, hint, mapUrl, address }: { title: string; openLabel: string; hint: string; mapUrl: string | null; address: readonly string[] }) {
  const { embedSrc, href } = mapTarget(mapUrl, address);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line">
      <MapFrame src={embedSrc} title={title} hint={hint} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 sm:bottom-auto sm:top-3 sm:justify-end sm:p-4">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${openLabel}: ${title}`}
          className="group pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-white shadow-pop transition-colors hover:bg-navy-800"
        >
          <MapPin className="size-4 text-sky" aria-hidden="true" />
          {openLabel}
          <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
