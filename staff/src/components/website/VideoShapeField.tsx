"use client";

import { Monitor, Smartphone } from "lucide-react";
import { videoShapes, type VideoShape } from "./video-link-kind";
import type { WebsiteLabels } from "./types";

/**
 * The shape a video was made in: upright for phones, or wide. The website uses it to show the video well (an upright player on phones,
 * the whole video inside a wide player on large screens). The link suggests an answer (see `videoShapeOf`); the person who uploads has
 * the last word.
 */
export function VideoShapeField({ id, value, onChange, labels }: { id: string; value: VideoShape; onChange: (next: VideoShape) => void; labels: WebsiteLabels }) {
  const s = labels.website.shape;
  const choices = { phone: { Icon: Smartphone, name: s.phone, help: s.phoneHelp }, wide: { Icon: Monitor, name: s.wide, help: s.wideHelp } };
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-navy">{s.title}</legend>
      <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
        {videoShapes.map((shape) => {
          const { Icon, name, help } = choices[shape];
          return (
            <label key={shape} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3 has-checked:border-navy has-checked:bg-surface">
              <input type="radio" name={id} value={shape} checked={value === shape} onChange={() => onChange(shape)} className="mt-1 size-4 shrink-0 accent-navy" />
              <Icon className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-semibold text-navy">{name}</span>
                <span className="block text-sm text-ink-muted">{help}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
