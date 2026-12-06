"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { requestJson, staffAdminErrorMessage } from "@/components/auth/api";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import { AccessFields } from "./AccessFields";
import { buttonPrimary, buttonQuiet } from "./styles";
import type { AreaText, Person, StaffLabels } from "./types";

type Props = { t: StaffLabels; areaText: AreaText; person: Person; onSaved: (person: Person) => void; onClose: () => void };

/** Changing a person: their name (and email while they have no password yet) and what they can open. */
export function PersonEditWindow({ t, areaText, person, onSaved, onClose }: Props) {
  const s = t.staffAdmin;
  const [name, setName] = useState(person.name);
  const [email, setEmail] = useState(person.email);
  const [access, setAccess] = useState<{ role: StaffRole; areas: StaffArea[] }>({ role: person.role, areas: person.areas });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) return setError(s.errors.name);
    setBusy(true);
    setError(undefined);
    const result = await requestJson<Person>("PATCH", `/api/staff/admin/staff/${person.id}`, {
      name: name.trim(),
      ...(person.hasPassword ? {} : { email: email.trim() }),
      role: access.role,
      areas: access.areas,
    });
    setBusy(false);
    if (result.kind !== "ok") return setError(staffAdminErrorMessage(result, t));
    onSaved(result.data);
  }

  return (
    <FormWindow title={s.list.edit} help={person.name} closeLabel={s.list.cancel} busy={busy} onClose={onClose}>
      <form onSubmit={save} noValidate className="grid grid-cols-1 gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`name-${person.id}`} label={s.add.name}>
            <input id={`name-${person.id}`} value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" className={`${fieldClass} h-12`} />
          </Field>
          {!person.hasPassword && (
            <Field id={`email-${person.id}`} label={s.add.email}>
              <input id={`email-${person.id}`} type="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} className={`${fieldClass} h-12 text-start`} />
            </Field>
          )}
        </div>
        <AccessFields t={s} areaText={areaText} idPrefix={`edit-${person.id}`} role={access.role} areas={access.areas} onChange={setAccess} />
        <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
          {error && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={buttonPrimary}>
              {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy ? s.list.saving : s.list.save}
            </button>
            <button type="button" onClick={onClose} disabled={busy} className={buttonQuiet}>
              {s.list.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}
