"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, CircleSlash, Hourglass, LoaderCircle, Send } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Avatar, Card } from "@/components/ui/primitives";
import { requestJson, staffAdminErrorMessage, postJson } from "@/components/auth/api";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { initialsOf, type StaffArea, type StaffRole } from "@/lib/session-state";
import { AccessFields } from "./AccessFields";
import { buttonDanger, buttonOutline, buttonPrimary, buttonQuiet } from "./styles";
import { choosableAreas, type AreaText, type Delivery, type Person, type StaffLabels } from "./types";

/** One person: who they are, where they stand (waiting for a password, active, deactivated), what they can open, and what the CEO can do about it. */
export function PersonCard({
  t,
  locale,
  areaText,
  person,
  isSelf,
  onChanged,
  onInvite,
}: {
  t: StaffLabels;
  locale: Locale;
  areaText: AreaText;
  person: Person;
  isSelf: boolean;
  onChanged: (person: Person) => void;
  onInvite: (person: Person, delivery: Delivery) => void;
}) {
  const s = t.staffAdmin;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(person.name);
  const [email, setEmail] = useState(person.email);
  const [access, setAccess] = useState<{ role: StaffRole; areas: StaffArea[] }>({ role: person.role, areas: person.areas });
  const [busy, setBusy] = useState<"save" | "invite" | "active" | null>(null);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  const open = person.role === "admin" ? null : [areaText.work.name, ...choosableAreas.filter((area) => person.areas.includes(area)).map((area) => areaText[area].name)];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) return setError(s.errors.name);
    setBusy("save");
    setError(undefined);
    const result = await requestJson<Person>("PATCH", `/api/staff/admin/staff/${person.id}`, {
      name: name.trim(),
      ...(person.hasPassword ? {} : { email: email.trim() }),
      role: access.role,
      areas: access.areas,
    });
    setBusy(null);
    if (result.kind !== "ok") return setError(staffAdminErrorMessage(result, t));
    onChanged(result.data);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  async function setActive(active: boolean) {
    if (busy) return;
    if (!active && !window.confirm(fmt(s.list.deactivateConfirm, { name: person.name }))) return;
    setBusy("active");
    setError(undefined);
    const result = await requestJson<Person>("PATCH", `/api/staff/admin/staff/${person.id}`, { active });
    setBusy(null);
    if (result.kind !== "ok") return setError(staffAdminErrorMessage(result, t));
    onChanged(result.data);
  }

  async function sendLink() {
    if (busy) return;
    setBusy("invite");
    setError(undefined);
    const result = await postJson<{ user: Person; invite: Delivery }>(`/api/staff/admin/staff/${person.id}/invite`);
    setBusy(null);
    if (result.kind !== "ok") return setError(staffAdminErrorMessage(result, t));
    onChanged(result.data.user);
    onInvite(result.data.user, result.data.invite);
  }

  const status = !person.active
    ? { tone: "neutral" as const, Icon: CircleSlash, text: s.list.deactivated }
    : !person.hasPassword
      ? { tone: "warning" as const, Icon: Hourglass, text: s.list.waiting }
      : { tone: "success" as const, Icon: CircleCheck, text: s.list.active };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar initials={initialsOf(person.name)} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-navy">
            <span className="break-words">{person.name}</span>
            {isSelf && <Chip tone="info">{s.list.you}</Chip>}
          </p>
          <p className="break-all text-sm text-ink-muted" dir="ltr">
            {person.email}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Chip tone={person.role === "admin" ? "info" : "neutral"}>{t.roles[person.role]}</Chip>
            <Chip tone={status.tone} Icon={status.Icon}>
              {status.text}
            </Chip>
          </div>
          {person.hasPassword && <p className="mt-2 text-sm text-ink-muted">{person.lastLoginAt ? fmt(s.list.lastSignIn, { date: formatDate(person.lastLoginAt.slice(0, 10), locale) }) : s.list.neverSignedIn}</p>}
        </div>
      </div>

      {!editing && (
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{s.list.opens}</p>
          {open ? (
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {open.map((label) => (
                <li key={label} className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-navy">
                  {label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-ink-muted">{s.add.adminAll}</p>
          )}
        </div>
      )}

      {editing && (
        <form onSubmit={save} noValidate className="mt-4 grid grid-cols-1 gap-5 border-t border-line pt-4">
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
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy !== null} className={buttonPrimary}>
              {busy === "save" && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy === "save" ? s.list.saving : s.list.save}
            </button>
            <button type="button" onClick={() => setEditing(false)} className={buttonQuiet}>
              {s.list.cancel}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-3 text-sm font-semibold text-success">
          {s.list.saved}
        </p>
      )}

      {!isSelf && !editing && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setName(person.name); setEmail(person.email); setAccess({ role: person.role, areas: person.areas }); setEditing(true); }} className={buttonOutline}>
            {s.list.edit}
          </button>
          {person.active && (
            <button type="button" onClick={sendLink} disabled={busy !== null} className={buttonOutline}>
              {busy === "invite" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
              {s.list.resend}
            </button>
          )}
          <button type="button" onClick={() => setActive(!person.active)} disabled={busy !== null} className={person.active ? buttonDanger : buttonOutline}>
            {person.active ? s.list.deactivate : s.list.activate}
          </button>
        </div>
      )}
    </Card>
  );
}
