"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { postJson, signInErrorMessage } from "./api";
import dynamic from "next/dynamic";

// DEV AND BETA ONLY (remove with the test accounts, see lib/dev-accounts.ts): the test-account dropdown (the manager and two staff). The
// file is imported ONLY when NODE_ENV is not "production" or the beta switch NEXT_PUBLIC_BETA_ACCOUNTS=true was set when the app was built;
// without either, a production build does not contain the dropdown, the sample emails or the test password at all (check: npm run build,
// then search staff/.next for "jebel-dev-password"). Before launch, do not set the switch. Keep the condition this simple: anything the
// build cannot prove makes it keep the file.
const DevAccountPicker =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_BETA_ACCOUNTS === "true" ? dynamic(() => import("./DevAccountPicker").then((module) => module.DevAccountPicker)) : null;

export const primaryButton =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-wait disabled:opacity-70";

/** Email and password: a correct pair opens the portal (or the screen to choose a new password, for a temporary one). */
export function SignInForm({ t, notice }: { t: Dictionary["auth"]; notice?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | undefined>(notice);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError(t.signIn.errors.required);
      return;
    }
    setBusy(true);
    setError(undefined);
    const result = await postJson("/api/staff/auth/sign-in", { email: email.trim(), password });
    if (result.kind !== "ok") {
      setError(signInErrorMessage(result, t));
      setBusy(false);
      return;
    }
    // Stay "busy" while the next page loads, so a second tap cannot sign in twice.
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      {/* DEV ONLY: the test-account dropdown (never in a production build). */}
      {DevAccountPicker && (
        <DevAccountPicker
          onPick={(pickedEmail, pickedPassword) => {
            setEmail(pickedEmail);
            setPassword(pickedPassword);
            setError(undefined);
          }}
        />
      )}
      <Field id="email" label={t.signIn.email}>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "form-error" : undefined}
          className={`${fieldClass} h-12 text-start`}
        />
      </Field>

      <Field id="password" label={t.signIn.password}>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            dir="ltr"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "form-error" : undefined}
            className={`${fieldClass} h-12 pe-12 text-start`}
          />
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? t.signIn.hidePassword : t.signIn.showPassword}
            aria-pressed={visible}
            className="absolute right-1 top-1/2 grid grid-cols-1 size-11 -translate-y-1/2 place-items-center rounded-lg text-ink-muted hover:text-navy"
          >
            {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </Field>

      {error && (
        <p id="form-error" role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={primaryButton}>
        {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {busy ? t.signIn.submitting : t.signIn.submit}
      </button>

      <p className="text-center text-sm text-ink-muted">{t.signIn.forgot}</p>
    </form>
  );
}
