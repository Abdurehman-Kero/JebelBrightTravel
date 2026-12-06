"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { pillOutline, pillPrimary } from "@/components/inbox/styles";
import { buttonQuiet } from "@/components/staff/styles";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import type { DepartureDetail, OfficeLabels } from "./types";

type Values = { groupLeaderName: string; groupLeaderPhone: string; outbound: string; inbound: string; flightNotes: string };
const fromDeparture = (d: DepartureDetail): Values => ({ groupLeaderName: d.groupLeaderName ?? "", groupLeaderPhone: d.groupLeaderPhone ?? "", outbound: d.outbound ?? "", inbound: d.inbound ?? "", flightNotes: d.flightNotes ?? "" });

type Props = { labels: OfficeLabels; departure: DepartureDetail };

function OpsWindow({ labels, departure, onClose }: Props & { onClose: () => void }) {
  const d = labels.office.departures;
  const common = labels.office.common;
  const [values, setValues] = useState<Values>(() => fromDeparture(departure));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const router = useRouter();
  const set = (key: keyof Values, value: string) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const before = fromDeparture(departure);
    if ((Object.keys(values) as (keyof Values)[]).every((key) => values[key] === before[key])) return onClose();
    setBusy(true);
    setError(undefined);
    const result = await requestJson<DepartureDetail>("PATCH", `/api/staff/umrah-hajj/departures/${departure.id}`, values);
    setBusy(false);
    if (result.kind !== "ok") return setError(officeErrorMessage(result, labels));
    onClose();
    router.refresh();
  }

  return (
    <FormWindow title={d.ops} closeLabel={common.cancel} busy={busy} onClose={onClose}>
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
        <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
          {error && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={`${pillPrimary} min-w-32`}>
              {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy ? common.saving : common.save}
            </button>
            <button type="button" onClick={onClose} disabled={busy} className={buttonQuiet}>
              {common.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}

/** Who leads the group and the flights of a departure, as plain text staff keep up to date (the airline systems are not connected). */
export function DepartureOps({ labels, departure }: Props) {
  const d = labels.office.departures;
  const [editing, setEditing] = useState(false);
  const values = fromDeparture(departure);
  const rows = [
    { label: d.leaderName, value: values.groupLeaderName },
    { label: d.leaderPhone, value: values.groupLeaderPhone, ltr: true },
    { label: d.outbound, value: values.outbound },
    { label: d.inbound, value: values.inbound },
    { label: d.flightNotes, value: values.flightNotes },
  ];
  return (
    <div className="grid grid-cols-1 justify-items-start gap-4">
      <dl className="grid w-full grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-sm text-night-soft">{row.label}</dt>
            {/* What was typed keeps its own direction; it still starts on the same side as its label. */}
            <dd className="whitespace-pre-line break-words font-semibold text-night">
              <bdi dir={row.ltr ? "ltr" : "auto"}>{row.value || "-"}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" aria-haspopup="dialog" onClick={() => setEditing(true)} className={pillOutline}>
        <Pencil className="size-4" aria-hidden="true" />
        {labels.office.common.edit}
      </button>
      {editing && <OpsWindow labels={labels} departure={departure} onClose={() => setEditing(false)} />}
    </div>
  );
}
