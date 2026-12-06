"use client";

import { useState } from "react";
import { Check, ChevronRight, CircleCheck, LoaderCircle, MessageSquare } from "lucide-react";
import { Birr } from "@/components/office/Birr";
import { ContactLinks, ContactStatus, type ContactVia } from "@/components/office/ContactBar";
import { dayOf } from "@/components/office/format";
import type { InboxMessage, InboxRequest, InboxTab } from "@/components/office/types";
import { Card } from "@/components/ui/primitives";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { serviceLabelKey } from "@/components/website/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { CardPanel } from "./CardPanel";
import { StatePill } from "./StatePill";
import { pillPrimary } from "./styles";
import type { InboxAct, InboxLabels } from "./types";

type Props = { item: InboxRequest | InboxMessage; tab: InboxTab; t: InboxLabels; locale: Locale; meId: string; isAdmin: boolean; busy: string | null; problem: string | undefined; act: InboxAct; onProblem: (text: string | undefined) => void };

/**
 * One card of the Inbox (the owner's design): the service, who asked and how to reach them, what they asked, who handles it and where it
 * stands. The arrow opens the actions of a request; tapping Phone call, WhatsApp or Telegram opens them too, so "Mark as contacted" is right
 * there after the call. A message from the contact form is marked handled on the card itself.
 */
export function InboxCard({ item, tab, t, locale, meId, isAdmin, busy, problem, act, onProblem }: Props) {
  const o = t.office.inbox;
  const request = item.kind === "request" ? item : null;
  const contacted = Boolean(request?.contactedAt) && tab === "followup";
  const [expanded, setExpanded] = useState(false);
  const [via, setVia] = useState<ContactVia>(request?.preferred ?? "call");
  const mine = item.assignee?.id === meId;
  const canTake = Boolean(request) && tab !== "sent" && !mine && (!item.assignee || isAdmin);
  const Icon = contacted ? CircleCheck : item.service ? serviceIcon[item.service] : MessageSquare;
  const [handledBefore, handledAfter] = o.handledBy.split("{name}");
  const panel = `actions-${item.id}`;
  const working = busy === item.id;
  const pill = <StatePill t={t} tab={tab} minutes={item.waitingMinutes} contacted={request?.contactedAt ?? null} />;

  const facts = [
    item.service ? t.services[serviceLabelKey[item.service]] : null,
    fmt(t.inbox.language, { language: t.office.languages[item.language] }),
    request ? fmt(t.inbox.from, { source: t.office.sources[request.source] }) : null,
    request && request.callTime !== "any" ? fmt(o.callTime, { time: o.callTimes[request.callTime] }) : null,
    formatDate(dayOf(item.receivedAt), locale),
  ].filter(Boolean);

  return (
    <Card className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 p-4 sm:gap-x-6 sm:p-6">
      <span className={`grid size-12 place-items-center rounded-2xl sm:row-span-2 sm:size-[3.6rem] ${contacted ? "bg-emerald-100/70 text-emerald-600" : "bg-blue-100/60 text-royal"}`}>
        <Icon className="size-6 sm:size-7" aria-hidden="true" />
      </span>

      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3.5 gap-y-0.5 self-center sm:self-start sm:pt-1.5">
          <h2 dir="auto" className="break-words text-lg font-bold leading-snug text-night sm:text-xl">
            {item.name}
          </h2>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <a href={`tel:${item.phone}`} className="text-sm font-semibold text-royal hover:underline sm:text-[0.95rem]" dir="ltr">
              {item.phone}
            </a>
            {request && (
              <>
                <span aria-hidden="true" className="text-ink-muted">·</span>
                <span dir="ltr" className="text-xs text-ink-muted sm:text-sm">
                  {request.reference}
                </span>
              </>
            )}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3.5">
          <span className="max-sm:hidden">{pill}</span>
          {request && (
            <>
              <span aria-hidden="true" className="h-9 w-px bg-line max-sm:hidden" />
              <button type="button" aria-expanded={expanded} aria-controls={panel} aria-label={fmt(o.actions, { name: item.name })} onClick={() => setExpanded((value) => !value)} className="grid size-11 place-items-center rounded-full bg-blue-50 text-night transition-colors hover:bg-night-btn hover:text-white sm:size-9">
                <ChevronRight className={`size-5 transition-transform ${expanded ? "rotate-90" : "rtl:-scale-x-100"}`} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="col-span-2 mt-3 grid min-w-0 grid-cols-1 gap-1.5 sm:col-span-1 sm:col-start-2 sm:mt-1">
        <div className="mb-1 sm:hidden">{pill}</div>
        {item.summary && (
          <p dir="auto" className="whitespace-pre-line break-words text-base font-medium text-night sm:text-lg">
            {item.summary}
          </p>
        )}
        <ul className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-ink-muted sm:text-[0.95rem]">
          {facts.map((fact, index) => (
            <li key={index} className="flex items-center gap-2">
              {fact}
              {/* The dot follows its fact, so a wrapped line never starts with one. */}
              {index < facts.length - 1 && <span aria-hidden="true">·</span>}
            </li>
          ))}
        </ul>
        {request?.totalSantim != null && (
          <p className="text-sm font-semibold text-night">
            {o.sentPrice}: <Birr santim={request.totalSantim} locale={locale} />
          </p>
        )}
        {request && (
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted sm:text-[0.95rem]">
            {mine ? (
              <span className="font-semibold text-royal">{o.handledByYou}</span>
            ) : item.assignee ? (
              <span>
                {handledBefore}
                <bdi className="font-semibold text-royal">{item.assignee.name}</bdi>
                {handledAfter}
              </span>
            ) : (
              <span>{o.notAssigned}</span>
            )}
            {canTake && !item.assignee && (
              <button type="button" disabled={busy !== null} onClick={() => void act(item.id, `requests/${item.id}/take`)} className="min-h-9 font-semibold text-royal underline-offset-4 hover:underline disabled:opacity-60">
                {o.take}
              </button>
            )}
          </p>
        )}
        {contacted && request && <ContactStatus contact={request} labels={t} />}

        <div className="mt-2.5">
          <ContactLinks phone={item.phone} preferred={request?.preferred ?? null} labels={t} onPick={(picked) => { setVia(picked); if (request) setExpanded(true); }}>
            {!request && (
              <button type="button" disabled={busy !== null} onClick={() => void act(item.id, `messages/${item.id}/handled`)} className={`${pillPrimary} max-sm:w-full`}>
                {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4.5" aria-hidden="true" />}
                {o.handled}
              </button>
            )}
          </ContactLinks>
        </div>

        {request && expanded && (
          <div className="mt-2.5">
            <CardPanel id={panel} item={request} tab={tab} t={t} busy={busy !== null} problem={problem} canTake={canTake && Boolean(item.assignee)} via={via} onVia={setVia} act={act} onProblem={onProblem} />
          </div>
        )}
        {problem && (
          <p role="alert" className="mt-2 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
            {problem}
          </p>
        )}
      </div>
    </Card>
  );
}
