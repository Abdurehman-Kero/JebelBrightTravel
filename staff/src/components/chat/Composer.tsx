"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Check, Pencil, SendHorizontal, X } from "lucide-react";
import { fmt } from "@/i18n/format";
import type { ChatLabels, ChatMessage } from "./types";

const MAX = 2000;
type Props = { t: ChatLabels; peerName: string; replyTo: ChatMessage | null; onCancelReply: () => void; /** The message being changed: the box starts with its text and sending saves it. */ editing: ChatMessage | null; onCancelEdit: () => void; onSend: (body: string) => Promise<boolean> };

/**
 * The box at the bottom: it grows with what is typed (up to a few lines), Enter sends and Shift+Enter starts a new line on a computer (on a phone Enter is
 * a new line and the round button sends), and the text comes back with a message if the message could not be sent. A reply shows what it answers above the box;
 * editing shows the old text there, starts the box with it, and the round button saves (Escape leaves without saving). The parent gives it a new `key` for each edit.
 */
export function Composer({ t, peerName, replyTo, onCancelReply, editing, onCancelEdit, onSend }: Props) {
  const [text, setText] = useState(editing?.body ?? "");
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);

  const grow = () => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + el.offsetHeight - el.clientHeight, 128)}px`; // the content plus the border, or a scroll bar appears
  };

  useEffect(() => {
    if (editing || window.matchMedia("(pointer: fine)").matches) box.current?.focus(); // on a phone the keyboard would cover the messages
    if (editing) box.current?.setSelectionRange(editing.body.length, editing.body.length);
    requestAnimationFrame(grow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the box appears
  }, []);
  useEffect(() => {
    if (replyTo) box.current?.focus();
  }, [replyTo]);


  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!body) return;
    if (!editing) setText("");
    setFailed(false);
    requestAnimationFrame(grow);
    if (!(await onSend(body))) {
      if (!editing) setText((current) => current || body);
      setFailed(true);
      requestAnimationFrame(grow);
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape" && editing) return onCancelEdit();
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    void submit();
  };

  return (
    <form onSubmit={submit} className="border-t border-line bg-white p-2.5 sm:p-3">
      {editing && (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface py-1.5 ps-3 pe-1 text-sm">
          <Pencil className="size-4 shrink-0 text-royal-badge" aria-hidden="true" />
          <span className="min-w-0 flex-1 border-s-4 border-royal-badge ps-2">
            <span className="block truncate text-xs font-bold text-royal-badge">{t.editMessage}</span>
            <span dir="auto" className="block truncate text-ink-muted">{editing.body}</span>
          </span>
          <button type="button" onClick={onCancelEdit} aria-label={t.cancelEdit} title={t.cancelEdit} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-white sm:size-9">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      {replyTo && !editing && (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface py-1.5 ps-3 pe-1 text-sm">
          <span className="min-w-0 flex-1 border-s-4 border-royal-badge ps-2">
            <span className="block truncate text-xs font-bold text-royal-badge">{fmt(t.replyingTo, { name: replyTo.mine ? t.you : peerName })}</span>
            <span dir="auto" className="block truncate text-ink-muted">{replyTo.body}</span>
          </span>
          <button type="button" onClick={onCancelReply} aria-label={t.cancelReply} title={t.cancelReply} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-white sm:size-9">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      {failed && (
        <p role="alert" className="mb-2 rounded-lg bg-danger-50 px-3 py-2 text-sm font-medium text-danger">
          {t.sendFailed}
        </p>
      )}
      <div className="flex items-end gap-2">
        <textarea
          ref={box}
          value={text}
          rows={1}
          maxLength={MAX}
          dir="auto"
          aria-label={t.placeholder}
          placeholder={t.placeholder}
          onChange={(event) => {
            setText(event.target.value);
            grow();
          }}
          onKeyDown={onKeyDown}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-surface px-4 py-2.5 leading-normal text-navy placeholder:text-ink-muted"
        />
        <button type="submit" disabled={text.trim() === ""} aria-label={editing ? t.save : t.send} title={editing ? t.save : t.send} className="grid size-11 shrink-0 place-items-center rounded-full bg-royal-fill text-white transition-opacity hover:bg-navy-800 disabled:opacity-40">
          {editing ? <Check className="size-5" aria-hidden="true" /> : <SendHorizontal className="size-5 rtl:-scale-x-100" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
