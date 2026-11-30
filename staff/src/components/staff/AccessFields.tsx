"use client";

import { Check, ShieldCheck, UserRound } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import { choosableAreas, type AreaText } from "./types";

/**
 * The two choices the CEO makes for a person: the type of account (staff or CEO) and, for staff, what else they can open.
 * Today, Inbox and Bookings are always on (shown, not switchable); a CEO account opens everything, so nothing is asked.
 * Used when adding someone and when changing their access, so both screens speak the same way.
 */
export function AccessFields({
  t,
  areaText,
  idPrefix,
  role,
  areas,
  onChange,
}: {
  t: Dictionary["staffAdmin"];
  areaText: AreaText;
  idPrefix: string;
  role: StaffRole;
  areas: StaffArea[];
  onChange: (next: { role: StaffRole; areas: StaffArea[] }) => void;
}) {
  const choice = "flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3 has-[:checked]:border-sky has-[:checked]:bg-sky-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky";
  const roles: { value: StaffRole; label: string; help: string; Icon: typeof UserRound }[] = [
    { value: "staff", label: t.add.staff, help: t.add.staffHelp, Icon: UserRound },
    { value: "admin", label: t.add.admin, help: t.add.adminHelp, Icon: ShieldCheck },
  ];

  return (
    <div className="grid grid-cols-1 gap-5">
      <fieldset>
        <legend className="text-sm font-semibold text-navy">{t.add.account}</legend>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {roles.map(({ value, label, help, Icon }) => (
            <label key={value} className={choice}>
              <input type="radio" name={`${idPrefix}-role`} value={value} checked={role === value} onChange={() => onChange({ role: value, areas })} className="mt-1 size-4 accent-navy" />
              <span className="grid grid-cols-1 gap-0.5">
                <span className="flex items-center gap-2 font-semibold text-navy">
                  <Icon className="size-4 text-sky-700" aria-hidden="true" />
                  {label}
                </span>
                <span className="text-sm text-ink-muted">{help}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-navy">{t.add.access}</legend>
        {role === "admin" ? (
          <p className="mt-1.5 rounded-xl bg-surface px-3 py-3 text-sm text-ink-muted">{t.add.adminAll}</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink-muted">{t.add.accessHelp}</p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              <div className="flex min-h-14 items-start gap-3 rounded-xl bg-surface p-3">
                <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span className="grid grid-cols-1 gap-0.5">
                  <span className="font-semibold text-navy">
                    {areaText.work.name} <span className="ms-1 text-xs font-medium text-ink-muted">· {t.add.always}</span>
                  </span>
                  <span className="text-sm text-ink-muted">{areaText.work.hint}</span>
                </span>
              </div>
              {choosableAreas.map((area) => (
                <label key={area} className={choice}>
                  <input
                    type="checkbox"
                    name={`${idPrefix}-area`}
                    value={area}
                    checked={areas.includes(area)}
                    onChange={(event) => onChange({ role, areas: event.target.checked ? [...areas, area] : areas.filter((entry) => entry !== area) })}
                    className="mt-1 size-4 accent-navy"
                  />
                  <span className="grid grid-cols-1 gap-0.5">
                    <span className="font-semibold text-navy">{areaText[area].name}</span>
                    <span className="text-sm text-ink-muted">{areaText[area].hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </>
        )}
      </fieldset>
    </div>
  );
}
