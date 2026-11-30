"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, ShieldAlert } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { passwordErrorMessage, postJson } from "./api";
import { primaryButton } from "./SignInForm";

/**
 * Choosing a new password. `forced` is the first sign-in with a temporary password (made by an administrator): the person
 * cannot go anywhere else until they have chosen their own. Otherwise it is a voluntary change, with a way back.
 * The API checks the rules (length, common passwords, the email) and names every problem; this form only checks that
 * nothing is empty and the two new passwords match.
 */
export function ChangePasswordForm({ t, forced }: { t: Dictionary["auth"]; forced: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const p = t.password;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!current || !next || !again) return setError(p.errors.required);
    if (next !== again) return setError(p.errors.mismatch);
    setBusy(true);
    setError(undefined);
    const result = await postJson("/api/staff/auth/password/change", { currentPassword: current, newPassword: next });
    if (result.kind !== "ok") {
      setError(passwordErrorMessage(result, t));
      setBusy(false);
      return;
    }
    // The API gave this browser a fresh session; the portal is next.
    router.replace("/");
    router.refresh();
  }

  const field = (id: string, label: string, value: string, set: (value: string) => void, autoComplete: string, extra?: React.ReactNode) => (
    <Field id={id} label={label}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          dir="ltr"
          value={value}
          onChange={(event) => set(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "form-error" : undefined}
          className={`${fieldClass} h-12 pe-12 text-start`}
        />
        {extra}
      </div>
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      {forced && (
        <p className="flex items-start gap-3 rounded-xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-700">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {p.forced}
        </p>
      )}

      {field("current", p.current, current, setCurrent, "current-password")}
      {field(
        "new",
        p.new,
        next,
        setNext,
        "new-password",
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? t.signIn.hidePassword : t.signIn.showPassword}
          aria-pressed={visible}
          className="absolute right-1 top-1/2 grid grid-cols-1 size-11 -translate-y-1/2 place-items-center rounded-lg text-ink-muted hover:text-navy"
        >
          {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>,
      )}
      <p className="-mt-2 text-sm text-ink-muted">{p.rules}</p>
      {field("again", p.confirm, again, setAgain, "new-password")}

      {error && (
        <p id="form-error" role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={primaryButton}>
        {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {busy ? p.saving : p.submit}
      </button>

      {!forced && (
        <Link href="/" className="min-h-11 rounded-lg px-3 py-2.5 text-center text-sm font-semibold text-sky-700 hover:underline">
          {p.back}
        </Link>
      )}
    </form>
  );
}
