"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Mail } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import { requestJson, staffAdminErrorMessage } from "@/components/auth/api";
import type { Locale } from "@/i18n/config";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import { AccessFields } from "./AccessFields";
import { buttonPrimary, buttonQuiet } from "./styles";
import { defaultAreas, type AreaText, type Delivery, type Person, type StaffLabels } from "./types";

const languages: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "om", label: "Afaan Oromoo" },
  { value: "am", label: "አማርኛ" },
  { value: "ar", label: "العربية" },
];

/**
 * Adding a person: full name and email, what they can open, and the language of their email. Nothing else: there is no
 * password to invent or hand over. They get a link to choose their own, with a description of their access.
 */
export function AddPersonForm({
  t,
  areaText,
  locale,
  onAdded,
  onCancel,
}: {
  t: StaffLabels;
  areaText: AreaText;
  locale: Locale;
  onAdded: (person: Person, delivery: Delivery) => void;
  onCancel: () => void;
}) {
  const s = t.staffAdmin;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState<Locale>(locale);
  const [access, setAccess] = useState<{ role: StaffRole; areas: StaffArea[] }>({ role: "staff", areas: defaultAreas });
  const [error, setError] = useState<{ field?: "name" | "email"; text: string }>();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) return setError({ field: "name", text: s.errors.name });
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError({ field: "email", text: s.errors.emailInvalid });
    setBusy(true);
    setError(undefined);
    const result = await requestJson<{ user: Person; invite: Delivery }>("POST", "/api/staff/admin/staff", { name: name.trim(), email: email.trim(), language, role: access.role, areas: access.areas });
    setBusy(false);
    if (result.kind !== "ok") return setError({ text: staffAdminErrorMessage(result, t) });
    onAdded(result.data.user, result.data.invite);
  }

  return (
    <FormWindow title={s.add.title} closeLabel={s.add.cancel} busy={busy} onClose={onCancel}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="add-name" label={s.add.name} error={error?.field === "name" ? error.text : undefined}>
            <input id="add-name" name="name" autoComplete="off" placeholder={s.add.namePlaceholder} value={name} onChange={(event) => setName(event.target.value)} aria-invalid={error?.field === "name" ? true : undefined} className={`${fieldClass} h-12`} />
          </Field>
          <Field id="add-email" label={s.add.email} help={s.add.emailHelp} error={error?.field === "email" ? error.text : undefined}>
            <input
              id="add-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={error?.field === "email" ? true : undefined}
              className={`${fieldClass} h-12 text-start`}
            />
          </Field>
        </div>

        <AccessFields t={s} areaText={areaText} idPrefix="add" role={access.role} areas={access.areas} onChange={setAccess} />

        <Field id="add-language" label={s.add.language}>
          <select id="add-language" value={language} onChange={(event) => setLanguage(event.target.value as Locale)} className={`${fieldClass} h-12 sm:max-w-xs`}>
            {languages.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </Field>

        <p className="flex items-start gap-2 rounded-xl bg-sky-50 px-3 py-3 text-sm text-sky-700">
          <Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {s.add.note}
        </p>

        <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
          {error && !error.field && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {error.text}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={buttonPrimary}>
              {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy ? s.add.sending : s.add.submit}
            </button>
            <button type="button" onClick={onCancel} className={buttonQuiet}>
              {s.add.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}
