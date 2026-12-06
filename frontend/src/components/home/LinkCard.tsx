import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { frameShape } from "./video-shape";
import { VideoStage } from "./VideoStage";

/**
 * A video that does not play on our pages (Instagram, Facebook, Telegram, a TikTok short link that could not be looked up...): our own
 * cover picture, the name of its website, and one button that opens it there in a new tab. Nothing from that website loads here.
 */
export function LinkCard({ href, label, poster, overlay, platform, upright = false, sides }: { href: string; label: string; poster: ReactNode; overlay?: ReactNode; platform: string; upright?: boolean; sides?: ReactNode }) {
  return (
    <div className={`relative overflow-hidden bg-navy-950 ${frameShape(upright)}`}>
      {sides}
      <VideoStage upright={upright}>{poster}</VideoStage>
      <a href={href} target="_blank" rel="noopener noreferrer" className="group absolute inset-0 grid place-items-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky px-5 py-3 font-bold text-navy shadow-pop transition-transform group-hover:scale-105 group-focus-visible:scale-105">
          <ExternalLink className="size-5" aria-hidden="true" />
          {label}
        </span>
      </a>
      <span className="pointer-events-none absolute start-3 top-3 rounded-md bg-navy-950/80 px-2 py-0.5 text-xs font-semibold text-white">{platform}</span>
      {overlay && <div className="pointer-events-none absolute inset-0">{overlay}</div>}
    </div>
  );
}
