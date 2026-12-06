"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle, Phone, Send, Undo2 } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { WhatsAppIcon } from "@/components/ui/icons";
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

const pill = "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors max-sm:flex-1 sm:gap-3 sm:px-5 sm:text-[0.95rem]";
const quiet = `${pill} bg-white text-night-btn ring-1 ring-inset ring-line hover:bg-blue-50`;
const strong = `${pill} bg-night-btn text-white hover:bg-royal`;

/**
 * Phone call, WhatsApp and Telegram. The way the customer asked for on the website is the filled button (the phone call when they asked for
 * nothing). `children` adds further buttons to the same row.
 */
export function ContactLinks({ phone, preferred, labels, onPick, children }: { phone: string; preferred: ContactState["preferred"]; labels: ContactLabels; onPick?: (via: ContactVia) => void; children?: React.ReactNode }) {
  const c = labels.office.inbox.contact;
  const number = digits(phone);
  const links = [
    { key: "call" as const, href: `tel:${phone}`, Icon: Phone, text: c.vias.call, external: false },
    { key: "whatsapp" as const, href: `https://wa.me/${number}`, Icon: WhatsAppIcon, text: c.vias.whatsapp, external: true },
    { key: "telegram" as const, href: `https://t.me/+${number}`, Icon: Send, text: c.vias.telegram, external: true },
  ];
  return (
    <div className="flex min-w-0 flex-wrap gap-2 sm:gap-4">
      {links.map(({ key, href, Icon, text, external }) => (
        <a key={key} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={() => onPick?.(key)} className={(preferred ?? "call") === key ? strong : quiet}>
          <Icon className="size-4.5 shrink-0 max-[23rem]:hidden" aria-hidden="true" />
          {text}
        </a>
      ))}
      {children}
    </div>
  );
}

/** The tick that says the customer was reached: pick how, then "Mark as contacted". */
export function ContactMark({ id, via, onVia, labels, busy, onMark }: { id: string; via: ContactVia; onVia: (via: ContactVia) => void; labels: ContactLabels; busy: boolean; onMark: (via: ContactVia) => void }) {
  const c = labels.office.inbox.contact;
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2">
      <p className="text-sm text-ink-muted">{c.notYet}</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`contact-via-${id}`}>
          {c.via}
        </label>
        <select id={`contact-via-${id}`} value={via} onChange={(event) => onVia(event.target.value as ContactVia)} className="h-11 min-w-[8.5rem] flex-1 rounded-xl border border-line bg-white px-3 text-navy sm:w-52 sm:flex-none">
          {(Object.keys(c.vias) as ContactVia[]).map((value) => (
            <option key={value} value={value}>
              {c.vias[value]}
            </option>
          ))}
        </select>
        <button type="button" disabled={busy} onClick={() => onMark(via)} className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full bg-success px-5 py-2 text-center font-semibold text-white hover:opacity-90 disabled:opacity-60 max-sm:w-full">
          {busy ? <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" /> : <CircleCheck className="size-4.5" aria-hidden="true" />}
          {c.mark}
        </button>
      </div>
    </div>
  );
}

/** "Contacted by Hanan · WhatsApp", and how long ago. */
export function ContactStatus({ contact, labels }: { contact: ContactState; labels: ContactLabels }) {
  const c = labels.office.inbox.contact;
  if (!contact.contactedAt || !contact.contactedVia) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-success">
      <CircleCheck className="size-4.5 shrink-0" aria-hidden="true" />
      <span>{fmt(c.status, { name: contact.contactedBy?.name ?? "", via: c.vias[contact.contactedVia] })}</span>
      <Chip tone="neutral">{ago(minutesSinceIso(contact.contactedAt), labels.common.time)}</Chip>
    </p>
  );
}

/**
 * How to reach the customer and the tick that says it was done, as the booking page shows them. When staff have reached the customer they pick
 * how and tick "contacted", so the CEO can see it was done, by whom and how long ago. Tapping a contact link also pre-selects that way for the
 * tick. The tick can be taken back.
 */
export function ContactBar({ contact, labels, busy, onMark, onUndo }: { contact: ContactState; labels: ContactLabels; busy: boolean; onMark?: (via: ContactVia) => void; onUndo?: () => void }) {
  const c = labels.office.inbox.contact;
  const [via, setVia] = useState<ContactVia>(contact.preferred ?? "call");

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <ContactLinks phone={contact.phone} preferred={contact.preferred} labels={labels} onPick={setVia} />
      {contact.preferred && <p className="text-sm text-ink-muted">{fmt(c.prefers, { via: c.vias[contact.preferred] })}</p>}
      {onMark && (
        <div className="min-w-0 rounded-xl bg-surface p-3">
          {contact.contactedAt && contact.contactedVia ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <ContactStatus contact={contact} labels={labels} />
              {onUndo && (
                <button type="button" disabled={busy} onClick={onUndo} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-royal hover:bg-blue-50 disabled:opacity-60 sm:min-h-9">
                  <Undo2 className="size-4" aria-hidden="true" />
                  {labels.common.undo}
                </button>
              )}
            </div>
          ) : (
            <ContactMark id={digits(contact.phone)} via={via} onVia={setVia} labels={labels} busy={busy} onMark={onMark} />
          )}
        </div>
      )}
    </div>
  );
}
