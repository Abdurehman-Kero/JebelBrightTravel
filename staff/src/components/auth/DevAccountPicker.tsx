"use client";

// DEVELOPMENT ONLY (see lib/dev-accounts.ts for how to remove it). English text on purpose: it is a developer tool, not a screen.

import { FlaskConical } from "lucide-react";
import { DEV_PASSWORD, devAccounts } from "@/lib/dev-accounts";

/** A dropdown of the sample staff: choosing one fills in the email and password; then press "Sign in". */
export function DevAccountPicker({ onPick }: { onPick: (email: string, password: string) => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-3 text-navy">
      <label htmlFor="dev-account" className="flex items-center gap-2 text-sm font-bold">
        <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
        Test account <span className="font-medium text-ink-muted">(development only)</span>
      </label>
      <select
        id="dev-account"
        defaultValue=""
        onChange={(event) => {
          const account = devAccounts.find((entry) => entry.email === event.target.value);
          if (account) onPick(account.email, DEV_PASSWORD);
        }}
        dir="ltr"
        className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3 text-start text-[0.95rem] font-medium text-navy"
      >
        <option value="">Choose a test account...</option>
        {devAccounts.map((account) => (
          <option key={account.email} value={account.email}>
            {account.name} · {account.role}
          </option>
        ))}
      </select>
      <p className="mt-1.5 text-xs text-ink-muted">Fills in the email and password. Then press Sign in.</p>
    </div>
  );
}
