"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { inviteErrorMessage, postJson } from "./api";
import { primaryButton } from "./SignInForm";

/**
 * The person chooses their own password with the link from the invitation. The API checks the rules and names every
 * problem; this form only checks that nothing is empty and the two passwords match. When it is saved the link is spent,
 * and the person is signed in at once with the password they just chose.
 */
export function AcceptInviteForm({ t, token, email }: { t: { invite: Dictionary["invite"]; auth: Dictionary["auth"] }; token: string; email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const p = t.auth.password;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!password || !again) return setError(t.invite.required);
    if (password !== again) return setError(p.errors.mismatch);
    setBusy(true);
    setError(undefined);
    const saved = await postJson("/api/staff/auth/invite/accept", { token, password });
    if (saved.kind !== "ok") {
      setError(inviteErrorMessage(saved, t));
      setBusy(false);
      return;
    }
    // The password is chosen: sign in with it. If that somehow fails, the sign-in page is one step away.
    const signedIn = await postJson("/api/staff/auth/sign-in", { email, password });
    router.replace(signedIn.kind === "ok" ? "/" : "/sign-in");
    router.refresh();
  }

  const toggle = (
    <button
      type="button"
      onClick={() => setVisible((value) => !value)}
      aria-label={visible ? t.auth.signIn.hidePassword : t.auth.signIn.showPassword}
      aria-pressed={visible}
      className="absolute right-1 top-1/2 grid grid-cols-1 size-11 -translate-y-1/2 place-items-center rounded-lg text-ink-muted hover:text-navy"
    >
      {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
    </button>
  );
  const password_input = (id: string, value: string, set: (value: string) => void, autoComplete: string, withToggle: boolean) => (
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
      {withToggle && toggle}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      <Field id="invite-email" label={t.invite.email}>
        <input id="invite-email" value={email} readOnly dir="ltr" autoComplete="username" className={`${fieldClass} h-12 bg-surface text-start`} />
      </Field>
      <Field id="new-password" label={t.invite.password} help={p.rules}>
        {password_input("new-password", password, setPassword, "new-password", true)}
      </Field>
      <Field id="new-password-again" label={t.invite.confirm}>
        {password_input("new-password-again", again, setAgain, "new-password", false)}
      </Field>

      {error && (
        <p id="form-error" role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={primaryButton}>
        {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {busy ? t.invite.saving : t.invite.submit}
      </button>
    </form>
  );
}
