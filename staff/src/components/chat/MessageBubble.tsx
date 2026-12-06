import { Check, CheckCheck, Clock, CornerUpLeft } from "lucide-react";
import { timeOfDay } from "./chat-format";
import type { ChatLabels, ChatMessage } from "./types";

type Props = { message: ChatMessage; peerName: string; t: ChatLabels; onReply: (message: ChatMessage) => void; onJump: (id: string) => void };

/** One message: mine on the end side in blue, theirs on the start side in white; the reply it answers on top, and the time with one tick (sent) or two (seen) below. */
export function MessageBubble({ message, peerName, t, onReply, onJump }: Props) {
  const { mine, replyTo } = message;
  const status = message.pending ? t.statusSending : message.read ? t.statusSeen : t.statusSent;
  return (
    <div id={`m-${message.id}`} className={`group flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
      <div className={`min-w-0 max-w-[82%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[70%] ${mine ? "rounded-ee-md bg-royal-fill text-white" : "rounded-es-md bg-white text-navy ring-1 ring-line"} ${message.pending ? "opacity-80" : ""}`}>
        {replyTo && (
          <button
            type="button"
            onClick={() => onJump(replyTo.id)}
            className={`mb-1.5 block w-full min-w-0 rounded-md border-s-4 px-2 py-1 text-start text-sm ${mine ? "border-sky-300 bg-white/10" : "border-royal-badge bg-surface"}`}
          >
            <span className={`block truncate text-xs font-bold ${mine ? "text-sky-300" : "text-royal-badge"}`}>{replyTo.mine ? t.you : peerName}</span>
            <span dir="auto" className={`block truncate ${mine ? "text-white/85" : "text-ink-muted"}`}>{replyTo.body}</span>
          </button>
        )}
        <p dir="auto" className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{message.body}</p>
        <p className={`mt-1 flex items-center justify-end gap-1 text-[0.7rem] leading-none ${mine ? "text-white/75" : "text-ink-muted"}`}>
          <span dir="ltr">{timeOfDay(message.createdAt)}</span>
          {mine && (message.pending ? <Clock className="size-3.5" aria-hidden="true" /> : message.read ? <CheckCheck className="size-4 text-sky-300" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />)}
          {mine && <span className="sr-only">{status}</span>}
        </p>
      </div>
      {!message.pending && (
        <button
          type="button"
          onClick={() => onReply(message)}
          aria-label={t.reply}
          title={t.reply}
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted opacity-60 transition-opacity hover:bg-white hover:text-navy focus-visible:opacity-100 sm:size-9 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
        >
          <CornerUpLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
