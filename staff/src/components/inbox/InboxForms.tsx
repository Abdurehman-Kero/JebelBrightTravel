"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { parseBirr } from "@/components/office/RecordPaymentForm";
import { buttonDanger, buttonPrimary, buttonQuiet } from "@/components/staff/styles";
import { fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import type { InboxLabels } from "./types";

type FormProps = { id: string; /** Whose request it is. */ name: string; t: InboxLabels; busy: boolean; /** Why the last try was not saved. */ problem?: string; onCancel: () => void };

type FrameProps = Omit<FormProps, "id"> & { title: string; onSubmit: () => void; danger?: boolean; action: string; children: ReactNode };

/** One quick action of a request in its window: the field, then the buttons, which stay in view. */
function Frame({ title, name, t, busy, problem, onCancel, onSubmit, action, danger = false, children }: FrameProps) {
  const Icon = danger ? X : Check;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <FormWindow title={title} help={name} closeLabel={t.office.inbox.cancel} busy={busy} onClose={onCancel}>
      <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-3">
        {children}
        <div className={`mt-1 grid grid-cols-1 gap-3 ${windowFooter}`}>
          {problem && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {problem}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={danger ? buttonDanger : buttonPrimary}>
              {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Icon className="size-4" aria-hidden="true" />}
              {action}
            </button>
            <button type="button" disabled={busy} onClick={onCancel} className={buttonQuiet}>
              {t.office.inbox.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}

/** "I sent the price": the amount told to the customer, in birr. */
export function PriceForm({ id, onSave, onInvalid, ...shared }: FormProps & { onSave: (amountBirr: number) => void; onInvalid: (message: string) => void }) {
  const { t } = shared;
  const o = t.office.inbox;
  const [amount, setAmount] = useState("");
  const save = () => {
    const value = parseBirr(amount);
    if (value === null) onInvalid(t.office.errors.amount);
    else onSave(value);
  };
  return (
    <Frame {...shared} title={o.sendPrice} onSubmit={save} action={t.office.common.save}>
      <label htmlFor={`amount-${id}`} className="text-sm font-semibold text-navy">
        {o.amount}
        <span className="block font-normal text-ink-muted">{o.priceHelp}</span>
      </label>
      <input id={`amount-${id}`} dir="ltr" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} className={`${fieldClass} h-12 text-start sm:max-w-56`} />
    </Frame>
  );
}

/** "Lost": the customer will not book; the reason counts in the Reports. */
export function LostForm({ id, onSave, ...shared }: FormProps & { onSave: (reason: string) => void }) {
  const { t } = shared;
  const o = t.office.inbox;
  const [reason, setReason] = useState("price_too_high");
  const reasons = [
    ["price_too_high", t.office.reports.reasonPriceTooHigh],
    ["chose_other_agency", t.office.reports.reasonChoseOther],
    ["changed_plans", t.office.reports.reasonChangedPlans],
    ["no_answer", t.office.reports.reasonNoAnswer],
    ["other", t.office.reports.reasonOther],
  ] as const;
  return (
    <Frame {...shared} title={o.lost} onSubmit={() => onSave(reason)} action={o.confirmLost} danger>
      <label htmlFor={`reason-${id}`} className="text-sm font-semibold text-navy">
        {o.lostWhy}
      </label>
      <select id={`reason-${id}`} value={reason} onChange={(event) => setReason(event.target.value)} className={`${fieldClass} h-12 sm:max-w-72`}>
        {reasons.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </Frame>
  );
}
