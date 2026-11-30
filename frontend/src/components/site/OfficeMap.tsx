import { ArrowRight, MapPin } from "lucide-react";
import { flipRtl } from "@/components/ui/styles";
import { mapTarget } from "@/lib/map";

/**
 * The office on a real map (Google Maps, embedded with its own marker), on every screen. The whole map is one link: a tap opens
 * Google Maps with directions to the office, so a visitor goes straight there. The frame is lazy (the browser loads it only
 * when it is near the screen), it carries no script of ours, and nothing is read from the visitor. Where the pin sits follows the
 * "Map link" saved in the Staff Portal (see `lib/map.ts`).
 */
export function OfficeMap({ title, openLabel, mapUrl, address }: { title: string; openLabel: string; mapUrl: string | null; address: readonly string[] }) {
  const { embedSrc, href } = mapTarget(mapUrl, address);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line">
      <iframe src={embedSrc} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-64 w-full border-0 sm:h-80 lg:h-[26rem]" />
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${openLabel}: ${title}`}
        className="group absolute inset-0 z-10 flex items-end justify-center p-3 sm:justify-end sm:p-4"
      >
        <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-white shadow-pop transition-colors group-hover:bg-navy-800">
          <MapPin className="size-4 text-sky" aria-hidden="true" />
          {openLabel}
          <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
