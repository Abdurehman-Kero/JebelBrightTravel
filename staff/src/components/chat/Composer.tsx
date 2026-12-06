"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SendHorizontal, X } from "lucide-react";
import { fmt } from "@/i18n/format";
import type { ChatLabels, ChatMessage } from "./types";

const MAX = 2000;
type Props = { t: ChatLabels; peerName: string; replyTo: ChatMessage | null; onCancelReply: () => void; onSend: (body: string) => Promise<boolean> };

/**
 * The box at the bottom: it grows with what is typed (up to a few lines), Enter sends and Shift+Enter starts a new line on a computer (on a phone Enter is
 * a new line and the round button sends), and the text comes back with a message if the message could not be sent. A reply shows what it answers above the box.
 */
export function Composer({ t, peerName, replyTo, onCancelReply, onSend }: Props) {
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) box.current?.focus(); // on a phone the keyboard would cover the messages
  }, []);
  useEffect(() => {
    if (replyTo) box.current?.focus();
  }, [replyTo]);

  const grow = () => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  };

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    setFailed(false);
    requestAnimationFrame(grow);
    if (!(await onSend(body))) {
      setText((current) => current || body);
      setFailed(true);
      requestAnimationFrame(grow);
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    void submit();
  };

  return (
    <form onSubmit={submit} className="border-t border-line bg-white p-2.5 sm:p-3">
      {replyTo && (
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
        <button type="submit" disabled={text.trim() === ""} aria-label={t.send} title={t.send} className="grid size-11 shrink-0 place-items-center rounded-full bg-royal-fill text-white transition-opacity hover:bg-navy-800 disabled:opacity-40">
          <SendHorizontal className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
