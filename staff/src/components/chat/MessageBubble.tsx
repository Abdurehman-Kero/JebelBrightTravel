import { Check, CheckCheck, Clock, CornerUpLeft, Forward, MoreVertical, Pin } from "lucide-react";
import { fmt } from "@/i18n/format";
import { Attachment } from "./Attachment";
import { previewText, timeOfDay } from "./chat-format";
import type { MenuPoint } from "./ActionMenu";
import type { ChatLabels, ChatMessage } from "./types";

type Props = { message: ChatMessage; peerName: string; t: ChatLabels; onReply: (message: ChatMessage) => void; onJump: (id: string) => void; onMenu: (message: ChatMessage, at: MenuPoint) => void };

const sideButton = "grid size-11 shrink-0 place-items-center rounded-full text-ink-muted opacity-60 transition-opacity hover:bg-white hover:text-navy focus-visible:opacity-100 sm:size-9 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100";

/**
 * One message: mine on the end side in blue, theirs on the start side in white; "forwarded from" and the reply it answers on top, and below the time
 * with "edited", a pin when it is pinned, and one tick (sent) or two (seen). A right click, a long press or the three dots open the actions.
 */
export function MessageBubble({ message, peerName, t, onReply, onJump, onMenu }: Props) {
  const { mine, replyTo } = message;
  const status = message.pending ? t.statusSending : message.read ? t.statusSeen : t.statusSent;
  return (
    <div id={`m-${message.id}`} className={`group flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
      <div
        onContextMenu={(event) => {
          if (message.pending) return;
          event.preventDefault();
          onMenu(message, { x: event.clientX, y: event.clientY });
        }}
        className={`min-w-0 max-w-[82%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[70%] ${mine ? "rounded-ee-md bg-royal-fill text-white" : "rounded-es-md bg-white text-navy ring-1 ring-line"} ${message.pending ? "opacity-80" : ""}`}
      >
        {message.forwardedFrom && (
          <p dir="auto" className={`mb-1 flex items-center gap-1.5 text-xs font-bold ${mine ? "text-sky-300" : "text-royal-badge"}`}>
            <Forward className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
            <span className="min-w-0 truncate">{fmt(t.forwardedFrom, { name: message.forwardedFrom })}</span>
          </p>
        )}
        {replyTo && (
          <button
            type="button"
            onClick={() => onJump(replyTo.id)}
            className={`mb-1.5 block w-full min-w-0 rounded-md border-s-4 px-2 py-1 text-start text-sm ${mine ? "border-sky-300 bg-white/10" : "border-royal-badge bg-surface"}`}
          >
            <span className={`block truncate text-xs font-bold ${mine ? "text-sky-300" : "text-royal-badge"}`}>{replyTo.mine ? t.you : peerName}</span>
            <span dir="auto" className={`block truncate ${mine ? "text-white/85" : "text-ink-muted"}`}>{previewText(replyTo, t)}</span>
          </button>
        )}
        {message.attachment && <Attachment messageId={message.id} attachment={message.attachment} mine={mine} pending={message.pending === true} t={t} />}
        {message.body && <p dir="auto" className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${message.attachment ? "mt-1.5" : ""}`}>{message.body}</p>}
        <p className={`mt-1 flex items-center justify-end gap-1 text-[0.7rem] leading-none ${mine ? "text-white/75" : "text-ink-muted"}`}>
          {message.pinned && <Pin className="size-3 shrink-0" aria-label={t.pinnedMessage} />}
          {message.edited && <span>{t.edited}</span>}
          <span dir="ltr">{timeOfDay(message.createdAt)}</span>
          {mine && (message.pending ? <Clock className="size-3.5" aria-hidden="true" /> : message.read ? <CheckCheck className="size-4 text-sky-300" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />)}
          {mine && <span className="sr-only">{status}</span>}
        </p>
      </div>
      {!message.pending && (
        <>
          <button type="button" onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            onMenu(message, { x: box.left, y: box.bottom });
          }} aria-label={t.more} aria-haspopup="menu" title={t.more} className={sideButton}>
            <MoreVertical className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onReply(message)} aria-label={t.reply} title={t.reply} className={`${sideButton} [@media(hover:none)]:hidden`}>
            <CornerUpLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
