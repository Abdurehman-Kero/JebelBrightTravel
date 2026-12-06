import { Pin, PinOff } from "lucide-react";
import { previewText } from "./chat-format";
import type { ChatLabels, ChatPinned } from "./types";

/** The pinned message under the person's name: the text (a tap goes to it in the conversation) and a button to unpin it. */
export function PinnedBar({ pinned, t, onGo, onUnpin }: { pinned: ChatPinned; t: ChatLabels; onGo: (id: string) => void; onUnpin: (id: string) => void }) {
  return (
    <div className="flex items-center border-b border-line bg-white ps-3 pe-1">
      <button type="button" onClick={() => onGo(pinned.id)} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-start">
        <Pin className="size-4 shrink-0 text-royal-badge" aria-hidden="true" />
        <span className="min-w-0 border-s-4 border-royal-badge ps-2">
          <span className="block text-xs font-bold text-royal-badge">{t.pinnedMessage}</span>
          <span dir="auto" className="block truncate text-sm text-navy">{previewText(pinned, t)}</span>
        </span>
      </button>
      <button type="button" onClick={() => onUnpin(pinned.id)} aria-label={t.unpin} title={t.unpin} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface">
        <PinOff className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
