"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, HandHelping, LoaderCircle, Send, X } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonDanger, buttonOutline, buttonPrimary, buttonQuiet } from "@/components/staff/styles";
import { Chip } from "@/components/ui/Chip";
import { fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { TimerChip } from "@/components/ui/status";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { serviceLabelKey } from "@/components/website/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { duration } from "@/i18n/time";
import { ContactBar } from "./ContactBar";
import { parseBirr } from "./RecordPaymentForm";
import { Birr } from "./Birr";
import { dayOf } from "./format";
import type { DbService, InboxMessage, InboxRequest, InboxTab, OfficeLabels } from "./types";

type Dict = Pick<Dictionary, "inbox" | "timer" | "common" | "sources" | "services"> & { office: Dictionary["office"]; auth: Pick<Dictionary["auth"], "errors"> };
const serviceOf = (key: DbService | null) => (key ? serviceLabelKey[key] : null);
const iconFor = (key: DbService | null) => serviceIcon[key ?? "umrah"];
/** The tabs where a request is still open for contact, a price or closing. */
const open_ = (tab: InboxTab) => tab === "price" || tab === "hajj" || tab === "followup";

type Props = { items: (InboxRequest | InboxMessage)[]; tab: InboxTab; t: Dict; locale: Locale; meId: string; isAdmin: boolean };

/**
 * The cards of one Inbox tab. A request shows what the customer asked, how long it has waited (amber after 20 minutes, red after 30) and who
 * handles it; staff can call or chat, take it, record the price they sent, or mark it lost with a reason. A message can be marked handled.
 * After every action the page is read again, so the lists, counts and the sidebar badge are always the real ones.
 */
export function InboxCards({ items, tab, t, locale, meId, isAdmin }: Props) {
  const o = t.office.inbox;
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: t.auth };
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState<{ id: string; form: "price" | "lost" } | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("price_too_high");
  const [problem, setProblem] = useState<{ id: string; text: string }>();

  async function act(id: string, path: string, body?: unknown, invalid?: string) {
    if (busy) return;
    if (invalid) return setProblem({ id, text: invalid });
    setBusy(id);
    setProblem(undefined);
    const result = await requestJson("POST", `/api/staff/inbox/${path}`, body);
    setBusy(null);
    if (result.kind !== "ok") return setProblem({ id, text: officeErrorMessage(result, labels) });
    setOpen(null);
    setAmount("");
    router.refresh();
  }

  const reasons = [
    ["price_too_high", t.office.reports.reasonPriceTooHigh],
    ["chose_other_agency", t.office.reports.reasonChoseOther],
    ["changed_plans", t.office.reports.reasonChangedPlans],
    ["no_answer", t.office.reports.reasonNoAnswer],
    ["other", t.office.reports.reasonOther],
  ] as const;

  return (
    <ul className="grid grid-cols-1 gap-3 sm:gap-4">
      {items.map((item) => {
        const Icon = iconFor(item.service);
        const serviceKey = serviceOf(item.service);
        const working = busy === item.id;
        const mine = item.assignee?.id === meId;
        const request = item.kind === "request" ? item : null;
        return (
          <li key={item.id}>
            <Card className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 sm:p-5">
              <span className="grid grid-cols-1 size-11 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 self-center">
                <p dir="auto" className="font-bold text-navy">
                  {item.name}
                </p>
                <a href={`tel:${item.phone}`} className="text-sm text-sky-700 hover:underline" dir="ltr">
                  {item.phone}
                </a>
                {request && (
                  <span dir="ltr" className="text-xs text-ink-muted">
                    {request.reference}
                  </span>
                )}
              </div>
              <div className="col-start-2 justify-self-start sm:col-start-3 sm:row-start-1 sm:self-center sm:justify-self-end">
                {request && tab === "price" ? <TimerChip minutes={item.waitingMinutes} timer={t.timer} time={t.common.time} /> : <Chip tone="neutral">{fmt(t.inbox.waiting, { t: duration(item.waitingMinutes, t.common.time) })}</Chip>}
              </div>

              <div className="col-span-full min-w-0 sm:col-span-2 sm:col-start-2">
                <p dir="auto" className="whitespace-pre-line break-words text-navy">
                  {item.summary}
                </p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                  {serviceKey && <span className="font-medium text-navy">{t.services[serviceKey]}</span>}
                  <span>{fmt(t.inbox.language, { language: labels.office.languages[item.language] })}</span>
                  {request && <span>{fmt(t.inbox.from, { source: labels.office.sources[request.source] })}</span>}
                  {request && request.callTime !== "any" && <span>{fmt(o.callTime, { time: o.callTimes[request.callTime] })}</span>}
                  <span>{formatDate(dayOf(item.receivedAt), locale)}</span>
                </p>
                {request?.totalSantim != null && (
                  <p className="mt-2 text-sm font-semibold text-navy">
                    {o.sentPrice}: <Birr santim={request.totalSantim} locale={locale} />
                  </p>
                )}
                {item.assignee && <p className="mt-2 text-sm font-medium text-sky-700">{mine ? o.handledByYou : fmt(o.handledBy, { name: item.assignee.name })}</p>}
              </div>

              {open?.id === item.id && open.form === "price" && (
                <div className="col-span-full grid grid-cols-1 gap-3 rounded-xl bg-surface p-3 sm:col-span-2 sm:col-start-2">
                  <label htmlFor={`amount-${item.id}`} className="text-sm font-semibold text-navy">
                    {o.amount}
                    <span className="block font-normal text-ink-muted">{o.priceHelp}</span>
                  </label>
                  <input id={`amount-${item.id}`} dir="ltr" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} className={`${fieldClass} h-12 text-start sm:max-w-56`} />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={working} onClick={() => void act(item.id, `requests/${item.id}/price`, { amountBirr: parseBirr(amount) }, parseBirr(amount) === null ? t.office.errors.amount : undefined)} className={buttonPrimary}>
                      {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
                      {t.office.common.save}
                    </button>
                    <button type="button" disabled={working} onClick={() => { setOpen(null); setProblem(undefined); }} className={buttonQuiet}>
                      {o.cancel}
                    </button>
                  </div>
                </div>
              )}
              {open?.id === item.id && open.form === "lost" && (
                <div className="col-span-full grid grid-cols-1 gap-3 rounded-xl bg-surface p-3 sm:col-span-2 sm:col-start-2">
                  <label htmlFor={`reason-${item.id}`} className="text-sm font-semibold text-navy">
                    {o.lostWhy}
                  </label>
                  <select id={`reason-${item.id}`} value={reason} onChange={(event) => setReason(event.target.value)} className={`${fieldClass} h-12 sm:max-w-72`}>
                    {reasons.map(([key, text]) => (
                      <option key={key} value={key}>
                        {text}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={working} onClick={() => void act(item.id, `requests/${item.id}/lost`, { reason })} className={buttonDanger}>
                      {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
                      {o.confirmLost}
                    </button>
                    <button type="button" disabled={working} onClick={() => { setOpen(null); setProblem(undefined); }} className={buttonQuiet}>
                      {o.cancel}
                    </button>
                  </div>
                </div>
              )}

              {/* How to reach the customer (a call, WhatsApp or Telegram) and the tick that says it was done. */}
              <div className="col-span-full sm:col-span-2 sm:col-start-2">
                <ContactBar
                  contact={{ phone: item.phone, preferred: request?.preferred ?? null, contactedAt: request?.contactedAt ?? null, contactedVia: request?.contactedVia ?? null, contactedBy: request?.contactedBy ?? null }}
                  labels={t}
                  busy={working}
                  linksOnly={!request}
                  onMark={request ? (via) => void act(item.id, `requests/${item.id}/contacted`, { via }) : undefined}
                  onUndo={request ? () => void act(item.id, `requests/${item.id}/contacted`, { done: false }) : undefined}
                />
              </div>

              <div className="col-span-full flex flex-wrap gap-2 sm:col-span-2 sm:col-start-2">
                {request && request.assignee?.id !== meId && open_(tab) && (!request.assignee || isAdmin) && (
                  <button type="button" disabled={busy !== null} onClick={() => void act(item.id, `requests/${item.id}/take`)} className={buttonOutline}>
                    {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <HandHelping className="size-4.5" aria-hidden="true" />}
                    {o.take}
                  </button>
                )}
                {request && open_(tab) && (
                  <button type="button" disabled={busy !== null} onClick={() => { setOpen({ id: item.id, form: "price" }); setProblem(undefined); }} className={buttonPrimary}>
                    <Send className="size-4.5" aria-hidden="true" />
                    {o.sendPrice}
                  </button>
                )}
                {request && (
                  <button type="button" disabled={busy !== null} onClick={() => { setOpen({ id: item.id, form: "lost" }); setProblem(undefined); }} className={buttonOutline}>
                    <X className="size-4.5" aria-hidden="true" />
                    {o.lost}
                  </button>
                )}
                {item.kind === "message" && (
                  <button type="button" disabled={busy !== null} onClick={() => void act(item.id, `messages/${item.id}/handled`)} className={buttonPrimary}>
                    {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4.5" aria-hidden="true" />}
                    {o.handled}
                  </button>
                )}
              </div>
              {problem?.id === item.id && (
                <p role="alert" className="col-span-full rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger sm:col-span-2 sm:col-start-2">
                  {problem.text}
                </p>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
