"use client";

import { useRef, useState } from "react";
import { Check, Copy, MailCheck, MailWarning } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { buttonOutline, buttonQuiet } from "./styles";
import type { Delivery, StaffLabels } from "./types";

/**
 * What happened to an invitation. When the email went out, that is all there is to show: the link is only in the email to the person's own
 * address (the API does not even return it), so nobody passes links around by hand. Only when the email could not be sent (no mail server is
 * set up, or it refused the message) does the API return the link, and then it is shown here, once, for the admin to pass on (Telegram, WhatsApp).
 */
export function InviteResult({ t, locale, person, delivery, onClose }: { t: StaffLabels; locale: Locale; person: { name: string; email: string }; delivery: Delivery; onClose: () => void }) {
  const s = t.staffAdmin.invite;
  const field = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const link = delivery.link;

  async function copy() {
    field.current?.select();
    try {
      await navigator.clipboard.writeText(link ?? "");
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
        <div>
          <p className="font-semibold text-navy">{delivery.emailed ? fmt(s.sent, { email: person.email }) : delivery.emailProblem === "send_failed" ? s.sendFailed : s.notConfigured}</p>
          {delivery.emailed && <p className="mt-1 text-sm text-ink-muted">{fmt(s.sentHelp, { date: formatDate(delivery.expiresAt.slice(0, 10), locale) })}</p>}
          {!delivery.emailed && delivery.emailDetail && (
            <p dir="ltr" className="mt-1 break-words text-start text-xs text-ink-muted">
              {delivery.emailDetail}
            </p>
          )}
        </div>
      </div>

      {link && (
        <>
          <label htmlFor="invite-link" className="mt-4 block text-sm font-semibold text-navy">
            {fmt(s.linkLabel, { name: person.name })}
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input
              id="invite-link"
              ref={field}
              readOnly
              dir="ltr"
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-start text-sm text-navy"
            />
            <button type="button" onClick={copy} className={buttonOutline}>
              {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? s.copied : s.copy}
            </button>
          </div>
          <p className="mt-2 text-sm text-ink-muted">{fmt(s.linkHelp, { date: formatDate(delivery.expiresAt.slice(0, 10), locale), name: person.name })}</p>
        </>
      )}

      <div className="mt-4">
        <button type="button" onClick={onClose} className={buttonQuiet}>
          {s.close}
        </button>
      </div>
    </Card>
  );
}
