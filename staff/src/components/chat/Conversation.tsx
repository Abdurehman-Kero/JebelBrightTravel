"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, Copy, CornerUpLeft, Forward, MessagesSquare, MoreVertical, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { fmt, initialsOf } from "@/i18n/format";
import { ago } from "@/i18n/time";
import { Avatar } from "@/components/ui/primitives";
import { ActionMenu, type MenuItem, type MenuPoint } from "./ActionMenu";
import { dayHeading, groupByDay, presenceText } from "./chat-format";
import { ConfirmDialog, ForwardDialog } from "./ChatDialogs";
import { copyText } from "./clipboard";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";
import { PinnedBar } from "./PinnedBar";
import type { ChatActions, ChatLabels, ChatMessage, ChatPerson } from "./types";
import type { Conversation as State } from "./useChat";

type Props = { person: ChatPerson; people: ChatPerson[]; state: State | null; now: number | null; locale: Locale; t: ChatLabels; onClose: () => void; actions: ChatActions };
type Menu = { at: MenuPoint; message: ChatMessage | null };
type Dialog = { kind: "delete" | "forward"; message: ChatMessage } | { kind: "clear" };

/**
 * The right side: who it is and when they were last seen, the pinned message, the messages by day (with a line where the unread ones start), and the
 * box to write in. A message has the actions Telegram has: reply, copy, edit (mine), pin, forward and delete (for me, or for both when it is mine);
 * the three dots by the name clear the history.
 */
export function Conversation({ person, people, state, now, locale, t, onClose, actions }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true); // keep the newest message in view, unless they scrolled up to read
  const grew = useRef<number | null>(null); // the height before older messages were added
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  const messages = state?.messages ?? [];
  const status = presenceText(person, now, t, (minutes) => ago(minutes, t.time), (template, time) => fmt(template, { time }));

  // The small message at the bottom ("Copied") goes away by itself.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(timer);
  }, [notice]);
  const say = (text: string) => setNotice({ text });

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

  /** Scrolls to a message and lets it blink once; an older one is read first. */
  const jump = async (id: string) => {
    const find = () => scroller.current?.querySelector<HTMLElement>(`#m-${CSS.escape(id)}`);
    if (!find()) {
      stick.current = false;
      if (!(await actions.until(id))) return;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    const el = find();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 900 });
  };
  const back = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClose();
  };

  const run = async (work: Promise<boolean>) => {
    if (!(await work)) say(t.actionFailed);
  };
  const startReply = (message: ChatMessage) => {
    setEditing(null);
    setReplyTo(message);
  };

  const messageItems = (message: ChatMessage): MenuItem[] => [
    { key: "reply", label: t.reply, Icon: CornerUpLeft, onSelect: () => startReply(message) },
    ...(message.body ? [{ key: "copy", label: t.copy, Icon: Copy, onSelect: () => void copyText(message.body).then((ok) => say(ok ? t.copied : t.actionFailed)) }] : []),
    ...(message.mine && message.attachment?.kind !== "voice" ? [{ key: "edit", label: t.edit, Icon: Pencil, onSelect: () => (setReplyTo(null), setEditing(message)) }] : []),
    message.pinned
      ? { key: "pin", label: t.unpin, Icon: PinOff, onSelect: () => void run(actions.pin(message.id, false)) }
      : { key: "pin", label: t.pin, Icon: Pin, onSelect: () => void run(actions.pin(message.id, true)) },
    { key: "forward", label: t.forward, Icon: Forward, onSelect: () => setDialog({ kind: "forward", message }) },
    { key: "delete", label: t.deleteMessage, Icon: Trash2, danger: true, onSelect: () => setDialog({ kind: "delete", message }) },
  ];
  const headerItems: MenuItem[] = [{ key: "clear", label: t.clearHistory, Icon: Trash2, danger: true, onSelect: () => setDialog({ kind: "clear" }) }];

  return (
    <section aria-label={fmt(t.messagesLabel, { name: person.name })} className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
      <header className="flex items-center gap-3 border-b border-line bg-white px-2 py-2 sm:px-4">
        <Link href="/chat" scroll={false} onClick={back} aria-label={t.back} title={t.back} className="grid size-11 shrink-0 place-items-center rounded-full text-navy hover:bg-surface md:hidden">
          <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
        <Avatar size="lg" initials={initialsOf(person.name)} />
        <div className="min-w-0 flex-1">
          <h2 dir="auto" className="truncate font-bold text-navy">{person.name}</h2>
          <p className="truncate text-sm text-ink-muted">
            <span className={status === t.online ? "font-semibold text-success" : ""}>{status ?? t.roles[person.role]}</span>
            {status && <span aria-hidden="true"> · </span>}
            {status && t.roles[person.role]}
          </p>
        </div>
        <button
          type="button"
          aria-label={t.more}
          aria-haspopup="menu"
          title={t.more}
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            setMenu({ at: { x: box.right - 224, y: box.bottom + 4 }, message: null });
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface"
        >
          <MoreVertical className="size-5" aria-hidden="true" />
        </button>
      </header>
      {state?.pinned && <PinnedBar pinned={state.pinned} t={t} onGo={(id) => void jump(id)} onUnpin={(id) => void run(actions.pin(id, false))} />}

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
                actions.older();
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
                  <MessageBubble message={message} peerName={person.name} t={t} onReply={startReply} onJump={(id) => void jump(id)} onMenu={(m, at) => setMenu({ at, message: m })} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {notice && (
        <p role="status" className="pointer-events-none absolute inset-x-0 bottom-24 mx-auto w-fit max-w-[90%] rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {notice.text}
        </p>
      )}

      <Composer
        key={`${person.id}:${editing?.id ?? ""}`}
        t={t}
        peerName={person.name}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        editing={editing}
        onCancelEdit={() => setEditing(null)}
        onSendFile={async (file, options) => {
          stick.current = true;
          const reply = replyTo;
          setReplyTo(null);
          const result = await actions.sendFile(file, { ...options, replyTo: reply });
          if (result !== "ok") setReplyTo(reply);
          return result;
        }}
        onSend={async (body) => {
          if (editing) {
            const ok = await actions.edit(editing, body);
            if (ok) setEditing(null);
            return ok;
          }
          stick.current = true;
          const reply = replyTo;
          setReplyTo(null);
          const ok = await actions.send(body, reply);
          if (!ok) setReplyTo(reply);
          return ok;
        }}
      />

      {menu && <ActionMenu at={menu.at} label={t.more} items={menu.message ? messageItems(menu.message) : headerItems} onClose={() => setMenu(null)} />}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          t={t}
          title={t.deleteTitle}
          text={t.deleteText}
          also={dialog.message.mine ? fmt(t.alsoDelete, { name: person.name }) : undefined}
          confirmLabel={t.deleteConfirm}
          onConfirm={(also) => actions.remove(dialog.message, also ? "everyone" : "me")}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "clear" && (
        <ConfirmDialog
          t={t}
          title={t.clearTitle}
          text={fmt(t.clearText, { name: person.name })}
          also={fmt(t.alsoDelete, { name: person.name })}
          confirmLabel={t.clearConfirm}
          onConfirm={(also) => actions.clear(also)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "forward" && <ForwardDialog t={t} people={people} onPick={(id) => actions.forward(dialog.message, id)} onClose={() => setDialog(null)} />}
    </section>
  );
}
