"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, MessagesSquare } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { fmt, initialsOf } from "@/i18n/format";
import { ago } from "@/i18n/time";
import { Avatar } from "@/components/ui/primitives";
import { dayHeading, groupByDay, presenceText } from "./chat-format";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";
import type { ChatLabels, ChatMessage, ChatPerson } from "./types";
import type { Conversation as State } from "./useChat";

type Props = { person: ChatPerson; state: State | null; now: number | null; locale: Locale; t: ChatLabels; onClose: () => void; onSend: (body: string, replyTo: ChatMessage | null) => Promise<boolean>; onOlder: () => void };

/** The right side: who it is and when they were last seen, the messages by day (with a line where the unread ones start), and the box to write in. */
export function Conversation({ person, state, now, locale, t, onClose, onSend, onOlder }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true); // keep the newest message in view, unless they scrolled up to read
  const grew = useRef<number | null>(null); // the height before older messages were added
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const messages = state?.messages ?? [];
  const status = presenceText(person, now, t, (minutes) => ago(minutes, t.time), (template, time) => fmt(template, { time }));

  // After the messages change: stay at the bottom when we were there, go to the unread line the first time, keep the place when older ones were added.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (grew.current !== null) {
      el.scrollTop += el.scrollHeight - grew.current;
      grew.current = null;
    } else if (stick.current) el.scrollTop = el.scrollHeight;
  }, [messages.length, state?.loading]);
  useLayoutEffect(() => {
    stick.current = true;
    const line = scroller.current?.querySelector<HTMLElement>("[data-unread-line]");
    if (line && scroller.current) {
      stick.current = false;
      scroller.current.scrollTop = Math.max(0, line.offsetTop - 72);
    }
  }, [person.id, state?.loading]);

  const jump = (id: string) => scroller.current?.querySelector(`#m-${CSS.escape(id)}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  const back = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClose();
  };

  return (
    <section aria-label={fmt(t.messagesLabel, { name: person.name })} className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
      <header className="flex items-center gap-3 border-b border-line bg-white px-2 py-2 sm:px-4">
        <Link href="/chat" scroll={false} onClick={back} aria-label={t.back} title={t.back} className="grid size-11 shrink-0 place-items-center rounded-full text-navy hover:bg-surface md:hidden">
          <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
        <Avatar size="lg" initials={initialsOf(person.name)} />
        <div className="min-w-0">
          <h2 dir="auto" className="truncate font-bold text-navy">{person.name}</h2>
          <p className="truncate text-sm text-ink-muted">
            <span className={status === t.online ? "font-semibold text-success" : ""}>{status ?? t.roles[person.role]}</span>
            {status && <span aria-hidden="true"> · </span>}
            {status && t.roles[person.role]}
          </p>
        </div>
      </header>

      <div
        ref={scroller}
        onScroll={(event) => {
          const el = event.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6"
      >
        {state?.hasMore && (
          <div className="mb-3 text-center">
            <button
              type="button"
              onClick={() => {
                grew.current = scroller.current?.scrollHeight ?? null;
                onOlder();
              }}
              className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-sky-700 ring-1 ring-line hover:ring-sky"
            >
              {t.older}
            </button>
          </div>
        )}
        {state?.failed && <p role="alert" className="mb-3 rounded-lg bg-danger-50 px-3 py-2 text-center text-sm font-medium text-danger">{t.loadFailed}</p>}
        {state && !state.loading && !state.failed && messages.length === 0 && (
          <div className="grid h-full place-items-center px-6 text-center text-ink-muted">
            <div>
              <MessagesSquare className="mx-auto size-10 text-sky-700" aria-hidden="true" />
              <p className="mt-3">{fmt(t.say, { name: person.name })}</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 gap-1.5">
          {groupByDay(messages).map((group) => (
            <div key={group.day} className="grid grid-cols-1 gap-1.5">
              <p className="sticky top-0 z-10 mx-auto my-2 w-fit rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-muted shadow-sm ring-1 ring-line">{dayHeading(group.items[0]!.createdAt, now, locale, t)}</p>
              {group.items.map((message) => (
                <div key={message.id} className="grid grid-cols-1 gap-1.5">
                  {message.id === state?.unreadFrom && (
                    <p data-unread-line className="my-2 rounded-full bg-royal-badge/10 py-1 text-center text-xs font-bold text-royal-badge">{t.unreadDivider}</p>
                  )}
                  <MessageBubble message={message} peerName={person.name} t={t} onReply={setReplyTo} onJump={jump} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Composer
        key={person.id}
        t={t}
        peerName={person.name}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        onSend={async (body) => {
          stick.current = true;
          const reply = replyTo;
          setReplyTo(null);
          const ok = await onSend(body, reply);
          if (!ok) setReplyTo(reply);
          return ok;
        }}
      />
    </section>
  );
}
