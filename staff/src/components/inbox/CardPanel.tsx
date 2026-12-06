"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, HandHelping, Send, Undo2, X } from "lucide-react";
import { ContactMark, type ContactVia } from "@/components/office/ContactBar";
import type { InboxRequest, InboxTab } from "@/components/office/types";
import { LostForm, PriceForm } from "./InboxForms";
import { pillOutline, pillPrimary } from "./styles";
import type { InboxAct, InboxLabels } from "./types";

type Props = { id: string; item: InboxRequest; tab: InboxTab; t: InboxLabels; busy: boolean; /** Why the last action on this card was not saved. */ problem?: string; canTake: boolean; via: ContactVia; onVia: (via: ContactVia) => void; act: InboxAct; onProblem: (text: string | undefined) => void };

/**
 * What opens under a request: the tick that the customer was reached (or taking it back), "I will handle it", "I sent the price", "Lost" and
 * the way to the whole booking.
 */
export function CardPanel({ id, item, tab, t, busy, problem, canTake, via, onVia, act, onProblem }: Props) {
  const o = t.office.inbox;
  const [form, setForm] = useState<"price" | "lost">();
  const open = tab !== "sent";
  const show = (next: "price" | "lost" | undefined) => {
    setForm(next);
    onProblem(undefined);
  };
  /** Sends what a window was filled with; the window closes when it is saved. */
  const send = async (path: string, body: object) => {
    if (await act(item.id, `requests/${item.id}/${path}`, body)) show(undefined);
  };
  const shared = { id: item.id, name: item.name, t, busy, problem, onCancel: () => show(undefined) };

  return (
    <div id={id} className="grid grid-cols-1 gap-3 border-t border-line pt-4">
      {!item.contactedAt && open && <ContactMark id={item.id} via={via} onVia={onVia} labels={t} busy={busy} onMark={(chosen) => void act(item.id, `requests/${item.id}/contacted`, { via: chosen })} />}
      <div className="flex flex-wrap items-center gap-2">
        {canTake && (
          <button type="button" disabled={busy} onClick={() => void act(item.id, `requests/${item.id}/take`)} className={pillOutline}>
            <HandHelping className="size-4.5" aria-hidden="true" />
            {o.take}
          </button>
        )}
        {open && (
          <button type="button" disabled={busy} aria-haspopup="dialog" onClick={() => show("price")} className={pillPrimary}>
            <Send className="size-4.5" aria-hidden="true" />
            {o.sendPrice}
          </button>
        )}
        <button type="button" disabled={busy} aria-haspopup="dialog" onClick={() => show("lost")} className={pillOutline}>
          <X className="size-4.5" aria-hidden="true" />
          {o.lost}
        </button>
        {item.contactedAt && (
          <button type="button" disabled={busy} onClick={() => void act(item.id, `requests/${item.id}/contacted`, { done: false })} className={pillOutline}>
            <Undo2 className="size-4.5" aria-hidden="true" />
            {t.common.undo}: {o.contacted}
          </button>
        )}
        <Link href={`/bookings/${item.reference}`} className="ms-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-royal hover:underline">
          {o.openBooking}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
      {form === "price" && <PriceForm {...shared} onInvalid={onProblem} onSave={(amountBirr) => void send("price", { amountBirr })} />}
      {form === "lost" && <LostForm {...shared} onSave={(reason) => void send("lost", { reason })} />}
    </div>
  );
}
