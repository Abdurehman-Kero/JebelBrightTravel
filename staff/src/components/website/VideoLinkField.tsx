"use client";

import { CircleCheck, Info } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { linkKind, type LinkKind } from "./video-link-kind";
import type { WebsiteLabels } from "./types";

/** The words that say what will happen to a link of each kind. */
function kindText(kind: LinkKind, platform: string, labels: WebsiteLabels): string | null {
  const l = labels.website.link;
  switch (kind) {
    case "youtube":
      return l.youtube;
    case "tiktok":
      return l.tiktok;
    case "tiktokShort":
      return l.tiktokShort;
    case "notVideo":
      return fmt(l.notVideo, { platform });
    case "other":
      return fmt(l.other, { platform });
    default:
      return null;
  }
}

/** The help for the cover picture of a link of this kind: a YouTube or TikTok video gets its cover by itself (when saved), any other link needs one. */
export function coverHelpFor(kind: LinkKind, labels: WebsiteLabels): string {
  return kind === "youtube" || kind === "tiktok" || kind === "tiktokShort" || kind === "empty" ? labels.website.common.coverHelp : labels.website.link.coverHelpOther;
}

/**
 * The field for the address of a video (a trip video or a traveler story): a YouTube or TikTok link plays on the website, any other
 * link opens on its own website. While typing, a line under the field says which of these it is, so nobody has to guess.
 */
export function VideoLinkField({ id, value, onChange, error, labels }: { id: string; value: string; onChange: (next: string) => void; error?: string; labels: WebsiteLabels }) {
  const c = labels.website.common;
  const { kind, platform } = linkKind(value);
  const text = kindText(kind, platform, labels);
  const plays = kind === "youtube" || kind === "tiktok" || kind === "tiktokShort";
  return (
    <div>
      <Field id={id} label={c.videoLink} help={text ? undefined : c.videoLinkHelp} error={error}>
        <input id={id} dir="ltr" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://..." value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={error ? true : undefined} className={`${fieldClass} h-12 text-start`} />
      </Field>
      {text && !error && (
        <p role="status" className={`mt-1.5 flex items-start gap-2 text-sm ${plays ? "text-success" : "text-ink-muted"}`}>
          {plays ? <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
          <span>{text}</span>
        </p>
      )}
    </div>
  );
}
