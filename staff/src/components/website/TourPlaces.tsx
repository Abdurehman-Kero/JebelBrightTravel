"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { buttonPrimary } from "@/components/staff/styles";
import { placesFromText } from "./places";
import type { WebsiteLabels } from "./types";

/**
 * The other places the tours page names under the trips, as small tags ("Dinsho", "Hawassa"...). One place per line; names stay in
 * Latin letters on every language of the website.
 */
export function TourPlaces({ labels, initial }: { labels: WebsiteLabels; initial: string[] }) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const [text, setText] = useState(initial.join("\n"));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(undefined);
    const result = await requestJson<{ places: string[] }>("PUT", "/api/staff/admin/website/tour-places", { places: placesFromText(text) });
    setBusy(false);
    if (result.kind !== "ok") return setMessage({ ok: false, text: websiteErrorMessage(result, labels) });
    setText(result.data.places.join("\n")); // what the API kept: trimmed, without repeats
    setMessage({ ok: true, text: c.saved });
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={save} noValidate className="grid grid-cols-1 gap-3">
        <div>
          <label htmlFor="tour-places" className="text-lg font-bold text-navy">
            {t.placesTitle}
          </label>
          <p id="tour-places-help" className="mt-1 text-sm text-ink-muted">
            {t.placesHelp}
          </p>
        </div>
        <textarea id="tour-places" rows={8} dir="ltr" aria-describedby="tour-places-help" value={text} onChange={(event) => setText(event.target.value)} className={`${fieldClass} py-2.5 text-start`} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className={buttonPrimary}>
            {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
            {busy ? c.saving : t.placesSave}
          </button>
          {message && (
            <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-success" : "text-danger"}`}>
              {message.text}
            </p>
          )}
        </div>
      </form>
    </Card>
  );
}
