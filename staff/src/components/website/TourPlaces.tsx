"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { buttonOutline } from "@/components/staff/styles";
import { fieldClass } from "@/components/ui/Field";
import { FormWindow } from "@/components/ui/FormWindow";
import { Card } from "@/components/ui/primitives";
import { FormFooter } from "./Controls";
import { placesFromText } from "./places";
import type { WebsiteLabels } from "./types";

function PlacesWindow({ labels, places, onSaved, onClose }: { labels: WebsiteLabels; places: string[]; onSaved: (places: string[]) => void; onClose: () => void }) {
  const t = labels.website.tours;
  const [text, setText] = useState(places.join("\n"));
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    const result = await requestJson<{ places: string[] }>("PUT", "/api/staff/admin/website/tour-places", { places: placesFromText(text) });
    setBusy(false);
    if (result.kind !== "ok") return setFailure(websiteErrorMessage(result, labels));
    onSaved(result.data.places); // what the API kept: trimmed, without repeats
  }

  return (
    <FormWindow title={t.placesTitle} closeLabel={labels.website.common.cancel} busy={busy} onClose={onClose}>
      <form onSubmit={save} noValidate className="grid grid-cols-1 gap-4">
        <p id="tour-places-help" className="text-sm text-ink-muted">
          {t.placesHelp}
        </p>
        <textarea id="tour-places" rows={10} dir="ltr" aria-label={t.placesTitle} aria-describedby="tour-places-help" value={text} onChange={(event) => setText(event.target.value)} className={`${fieldClass} py-2.5 text-start`} />
        <FormFooter busy={busy} error={failure} onCancel={onClose} labels={labels} submitLabel={t.placesSave} />
      </form>
    </FormWindow>
  );
}

/**
 * The other places the tours page names under the trips, as small tags ("Dinsho", "Hawassa"...). One place per line; names stay in
 * Latin letters on every language of the website.
 */
export function TourPlaces({ labels, initial }: { labels: WebsiteLabels; initial: string[] }) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const [places, setPlaces] = useState(initial);
  const [editing, setEditing] = useState(false);
  const router = useRouter();

  return (
    <Card className="grid grid-cols-1 gap-3 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{t.placesTitle}</h2>
        <button type="button" aria-haspopup="dialog" onClick={() => setEditing(true)} className={buttonOutline}>
          <Pencil className="size-4" aria-hidden="true" />
          {c.edit}
        </button>
      </div>
      {places.length === 0 ? (
        <p className="text-ink-muted">{c.empty}</p>
      ) : (
        <ul dir="ltr" className="flex flex-wrap justify-start gap-1.5">
          {places.map((place) => (
            <li key={place} className="rounded-full bg-surface px-3 py-1 text-sm font-medium text-navy">
              {place}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <PlacesWindow
          labels={labels}
          places={places}
          onClose={() => setEditing(false)}
          onSaved={(next) => {
            setPlaces(next);
            setEditing(false);
            router.refresh();
          }}
        />
      )}
    </Card>
  );
}
