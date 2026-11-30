"use client";

import { Download, LoaderCircle } from "lucide-react";
import { buttonOutline } from "@/components/staff/styles";
import { fmt } from "@/i18n/format";
import type { Img, VideoRef, WebsiteLabels } from "./types";

/**
 * "Get the cover from TikTok / YouTube", for a video or story that has no cover picture: its cover was never fetched (it was added before
 * covers were fetched, or the lookup failed that time). Not shown for other links, which give none, nor when there already is a cover.
 */
export function GetCoverButton({ video, cover, working, disabled, onClick, labels }: { video: VideoRef | null; cover: Img | null; working: boolean; disabled: boolean; onClick: () => void; labels: WebsiteLabels }) {
  if (!video || cover || video.provider === "link") return null;
  const l = labels.website.link;
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={buttonOutline}>
      {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
      {working ? l.gettingCover : fmt(l.getCover, { platform: video.platform })}
    </button>
  );
}
