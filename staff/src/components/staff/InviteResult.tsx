"use client";

import { useRef, useState } from "react";
import { Check, Copy, MailCheck, MailWarning } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { buttonOutline, buttonQuiet } from "./styles";
import type { Delivery, StaffLabels } from "./types";

/**
 * What happened to an invitation, and the link itself. The link is shown every time, even when the email went out: the CEO
 * can pass it on by hand (Telegram, WhatsApp) if email is not set up here or the message does not arrive. It works once.
 */
export function InviteResult({ t, locale, person, delivery, onClose }: { t: StaffLabels; locale: Locale; person: { name: string; email: string }; delivery: Delivery; onClose: () => void }) {
  const s = t.staffAdmin.invite;
  const field = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    field.current?.select();
    try {
      await navigator.clipboard.writeText(delivery.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The text is selected: the person can copy it by hand.
    }
  }

  return (
    <Card className={`p-4 sm:p-6 ${delivery.emailed ? "ring-success/30" : "ring-warning/40"}`}>
      <div role="status" className="flex items-start gap-3">
        {delivery.emailed ? <MailCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" /> : <MailWarning className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />}
        <p className="font-semibold text-navy">
          {delivery.emailed ? fmt(s.sent, { email: person.email }) : delivery.emailProblem === "send_failed" ? s.sendFailed : s.notConfigured}
        </p>
      </div>

      <label htmlFor="invite-link" className="mt-4 block text-sm font-semibold text-navy">
        {fmt(s.linkLabel, { name: person.name })}
      </label>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <input
          id="invite-link"
          ref={field}
          readOnly
          dir="ltr"
          value={delivery.link}
          onFocus={(event) => event.currentTarget.select()}
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-start text-sm text-navy"
        />
        <button type="button" onClick={copy} className={buttonOutline}>
          {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? s.copied : s.copy}
        </button>
      </div>
      <p className="mt-2 text-sm text-ink-muted">{fmt(s.linkHelp, { date: formatDate(delivery.expiresAt.slice(0, 10), locale), name: person.name })}</p>

      <div className="mt-4">
        <button type="button" onClick={onClose} className={buttonQuiet}>
          {s.close}
        </button>
      </div>
    </Card>
  );
}
