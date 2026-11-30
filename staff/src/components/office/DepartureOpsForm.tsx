"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonPrimary } from "@/components/staff/styles";
import { Field, fieldClass } from "@/components/ui/Field";
import type { DepartureDetail, OfficeLabels } from "./types";

type Values = { groupLeaderName: string; groupLeaderPhone: string; outbound: string; inbound: string; flightNotes: string };
const fromDeparture = (d: DepartureDetail): Values => ({ groupLeaderName: d.groupLeaderName ?? "", groupLeaderPhone: d.groupLeaderPhone ?? "", outbound: d.outbound ?? "", inbound: d.inbound ?? "", flightNotes: d.flightNotes ?? "" });

/** Who leads the group and the flights of a departure, as plain text staff keep up to date (the airline systems are not connected). */
export function DepartureOpsForm({ labels, departure }: { labels: OfficeLabels; departure: DepartureDetail }) {
  const d = labels.office.departures;
  const common = labels.office.common;
  const [saved, setSaved] = useState<Values>(() => fromDeparture(departure));
  const [values, setValues] = useState<Values>(saved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const set = (key: keyof Values, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const changed = (Object.keys(values) as (keyof Values)[]).some((key) => values[key] !== saved[key]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(undefined);
    const result = await requestJson<DepartureDetail>("PATCH", `/api/staff/umrah-hajj/departures/${departure.id}`, values);
    setBusy(false);
    if (result.kind !== "ok") return setMessage({ ok: false, text: officeErrorMessage(result, labels) });
    const next = fromDeparture(result.data);
    setSaved(next);
    setValues(next);
    setMessage({ ok: true, text: common.saved });
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="ops-leader" label={d.leaderName}>
          <input id="ops-leader" dir="auto" value={values.groupLeaderName} onChange={(event) => set("groupLeaderName", event.target.value)} className={`${fieldClass} h-12`} />
        </Field>
        <Field id="ops-phone" label={d.leaderPhone}>
          <input id="ops-phone" type="tel" dir="ltr" value={values.groupLeaderPhone} onChange={(event) => set("groupLeaderPhone", event.target.value)} className={`${fieldClass} h-12 text-start`} />
        </Field>
      </div>
      <Field id="ops-outbound" label={d.outbound} help={d.opsHelp}>
        <input id="ops-outbound" dir="auto" value={values.outbound} onChange={(event) => set("outbound", event.target.value)} className={`${fieldClass} h-12`} />
      </Field>
      <Field id="ops-inbound" label={d.inbound}>
        <input id="ops-inbound" dir="auto" value={values.inbound} onChange={(event) => set("inbound", event.target.value)} className={`${fieldClass} h-12`} />
      </Field>
      <Field id="ops-notes" label={d.flightNotes}>
        <textarea id="ops-notes" rows={3} dir="auto" value={values.flightNotes} onChange={(event) => set("flightNotes", event.target.value)} className={`${fieldClass} py-2.5`} />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy || !changed} className={buttonPrimary}>
          {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
          {busy ? common.saving : common.save}
        </button>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-success" : "text-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
