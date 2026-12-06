"use client";

import { useId, useState } from "react";
import { CalendarDays, Check, CircleDot, CircleSlash, LoaderCircle, Send, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Avatar, Card } from "@/components/ui/primitives";
import { requestJson, staffAdminErrorMessage, postJson } from "@/components/auth/api";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { initialsOf } from "@/lib/session-state";
import { PersonEditWindow } from "./PersonEditWindow";
import { PersonMenu } from "./PersonMenu";
import { buttonDangerSoft, buttonOutline } from "./styles";
import { choosableAreas, type AreaText, type Delivery, type Person, type StaffLabels } from "./types";

/**
 * One person as a row (the owner's design): who they are and where they stand, what they can open with a check beside each,
 * and what the manager can do about it. Three columns on a wide screen, two from tablet width (the buttons get a row of their
 * own), one stack on a phone. "Change access" is in the round menu, the other two actions are buttons.
 */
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
  const [busy, setBusy] = useState<"invite" | "active" | null>(null);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const permissionsId = useId();

  // A manager can open everything; staff get the daily work plus the areas switched on for them.
  const open = person.role === "admin" ? [s.add.adminAll] : [areaText.work.name, ...choosableAreas.filter((area) => person.areas.includes(area)).map((area) => areaText[area].name)];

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
      ? { tone: "warning" as const, Icon: TriangleAlert, text: s.list.waiting }
      : { tone: "success" as const, Icon: CircleDot, text: s.list.active };

  // Someone who has not chosen a password has never signed in: a dash, like the design; a person who has one but never used it says so.
  const lastSignIn = person.lastLoginAt ? fmt(s.list.lastSignIn, { date: formatDate(person.lastLoginAt.slice(0, 10), locale) }) : person.hasPassword ? s.list.neverSignedIn : fmt(s.list.lastSignIn, { date: "–" });

  return (
    <Card className="relative p-4 sm:p-5 xl:p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-0 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_23rem]">
        <div className="flex min-w-0 items-start gap-3.5 md:pe-6">
          <Avatar solid size="xl" initials={initialsOf(person.name)} />
          <div className="min-w-0 flex-1">
            {/* On a phone the round menu sits in the card's top corner, so only the name line keeps clear of it. */}
            <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-lg font-semibold leading-snug text-night ${isSelf ? "" : "pe-11 md:pe-0"}`}>
              <span className="break-words">{person.name}</span>
              {isSelf && <Chip tone="info">{s.list.you}</Chip>}
            </p>
            <p className="break-all text-[0.95rem] text-ink-muted" dir="ltr">
              {person.email}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Chip tone="success">{t.roles[person.role]}</Chip>
              <Chip tone={status.tone} Icon={status.Icon}>
                {status.text}
              </Chip>
            </div>
            <p className="mt-2.5 flex items-center gap-2 text-sm text-ink-muted">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              {lastSignIn}
            </p>
          </div>
        </div>

        <div className="border-t border-line pt-4 md:border-s md:border-t-0 md:ps-6 md:pt-0 xl:pe-6">
          <p id={permissionsId} className="text-sm font-semibold text-night">
            {s.list.opens}
          </p>
          <ul aria-labelledby={permissionsId} className="mt-2 grid grid-cols-1 gap-1.5">
            {open.map((label) => (
              <li key={label} className="flex items-start gap-2.5 text-sm text-navy">
                <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.75} aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {!isSelf && (
          <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-4 md:col-span-2 md:mt-4 xl:col-span-1 xl:mt-0 xl:border-s xl:border-t-0 xl:ps-6 xl:pt-0">
            {person.active && (
              <button type="button" onClick={sendLink} disabled={busy !== null} className={`${buttonOutline} min-w-0 flex-[1.5] text-center leading-tight xl:flex-none`}>
                {busy === "invite" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />}
                {s.list.resend}
              </button>
            )}
            <button type="button" onClick={() => setActive(!person.active)} disabled={busy !== null} className={`${person.active ? buttonDangerSoft : buttonOutline} min-w-0 flex-1 text-center leading-tight xl:flex-none`}>
              {person.active ? s.list.deactivate : s.list.activate}
            </button>
            <PersonMenu
              className="absolute end-3 top-3 md:relative md:end-auto md:top-auto"
              label={fmt(s.list.more, { name: person.name })}
              items={[
                {
                  key: "access",
                  label: s.list.edit,
                  Icon: SlidersHorizontal,
                  onSelect: () => {
                    setError(undefined);
                    setEditing(true);
                  },
                },
              ]}
            />
          </div>
        )}
      </div>

      {editing && (
        <PersonEditWindow
          t={t}
          areaText={areaText}
          person={person}
          onClose={() => setEditing(false)}
          onSaved={(next) => {
            onChanged(next);
            setEditing(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
          }}
        />
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-4 text-sm font-semibold text-success">
          {s.list.saved}
        </p>
      )}
    </Card>
  );
}
