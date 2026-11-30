"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle, MessageCircle, Phone, Send, Undo2 } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { ago } from "@/i18n/time";
import { minutesSinceIso } from "./format";

export type ContactVia = "call" | "whatsapp" | "telegram" | "other";

/** What staff need to reach a customer, and what has been done so far. */
export type ContactState = {
  phone: string;
  /** The way the customer asked for on the website form, when they did. */
  preferred: "call" | "whatsapp" | "telegram" | null;
  contactedAt: string | null;
  contactedVia: ContactVia | null;
  contactedBy: { id: string; name: string } | null;
};

export type ContactLabels = { office: Pick<Dictionary["office"], "inbox">; common: Pick<Dictionary["common"], "time" | "undo"> };

/** The digits of a phone number for a chat link (`wa.me/251912289996`, `t.me/+251912289996`). */
const digits = (phone: string) => phone.replace(/\D/g, "");

const base = "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold transition-colors";
const quiet = `${base} bg-white text-navy ring-1 ring-inset ring-line hover:bg-surface`;
const strong = `${base} bg-navy text-white hover:bg-navy-800`;

/**
 * How to reach the customer and the tick that says it was done. Staff call, or open a WhatsApp or Telegram chat (the way the customer asked for
 * is highlighted); when they have reached the customer they pick how and tick "contacted", so the CEO can see it was done, by whom and how
 * long ago. Tapping a contact link also pre-selects that way for the tick. The tick can be taken back.
 */
export function ContactBar({ contact, labels, busy, onMark, onUndo, linksOnly = false }: { contact: ContactState; labels: ContactLabels; busy: boolean; onMark?: (via: ContactVia) => void; onUndo?: () => void; linksOnly?: boolean }) {
  const c = labels.office.inbox.contact;
  const [via, setVia] = useState<ContactVia>(contact.preferred ?? "call");
  const number = digits(contact.phone);
  const links = [
    { key: "call" as const, href: `tel:${contact.phone}`, Icon: Phone, text: c.vias.call, external: false },
    { key: "whatsapp" as const, href: `https://wa.me/${number}`, Icon: MessageCircle, text: c.vias.whatsapp, external: true },
    { key: "telegram" as const, href: `https://t.me/+${number}`, Icon: Send, text: c.vias.telegram, external: true },
  ];

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <div className="flex min-w-0 flex-wrap gap-2">
        {links.map(({ key, href, Icon, text, external }) => (
          <a
            key={key}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            onClick={() => setVia(key)}
            className={contact.preferred === key ? strong : quiet}
          >
            <Icon className="size-4.5" aria-hidden="true" />
            {text}
          </a>
        ))}
      </div>
      {contact.preferred && <p className="text-sm text-ink-muted">{fmt(c.prefers, { via: c.vias[contact.preferred] })}</p>}

      {!linksOnly && onMark && (
        <div className="min-w-0 rounded-xl bg-surface p-3">
          {contact.contactedAt && contact.contactedVia ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-success">
                <CircleCheck className="size-4.5 shrink-0" aria-hidden="true" />
                <span>{fmt(c.status, { name: contact.contactedBy?.name ?? "", via: c.vias[contact.contactedVia] })}</span>
                <Chip tone="neutral">{ago(minutesSinceIso(contact.contactedAt), labels.common.time)}</Chip>
              </p>
              {onUndo && (
                <button type="button" disabled={busy} onClick={onUndo} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60 sm:min-h-9">
                  <Undo2 className="size-4" aria-hidden="true" />
                  {labels.common.undo}
                </button>
              )}
            </div>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-2">
              <p className="text-sm text-ink-muted">{c.notYet}</p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`contact-via-${number}`}>
                  {c.via}
                </label>
                <select
                  id={`contact-via-${number}`}
                  value={via}
                  onChange={(event) => setVia(event.target.value as ContactVia)}
                  className="h-11 min-w-[8.5rem] flex-1 rounded-xl border border-line bg-white px-3 text-navy sm:w-52 sm:flex-none"
                >
                  {(Object.keys(c.vias) as ContactVia[]).map((value) => (
                    <option key={value} value={value}>
                      {c.vias[value]}
                    </option>
                  ))}
                </select>
                <button type="button" disabled={busy} onClick={() => onMark(via)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-success px-4 font-semibold text-white hover:opacity-90 disabled:opacity-60">
                {busy ? <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" /> : <CircleCheck className="size-4.5" aria-hidden="true" />}
                {c.mark}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
