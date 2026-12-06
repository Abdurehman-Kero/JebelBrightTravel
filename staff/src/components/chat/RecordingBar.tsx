import { SendHorizontal, Trash2 } from "lucide-react";
import { clock } from "./chat-format";
import type { ChatLabels } from "./types";

/** What replaces the text box while a voice message is being recorded: throw it away, the running time with a red dot, and send. */
export function RecordingBar({ t, seconds, busy, onCancel, onSend }: { t: ChatLabels; seconds: number; busy: boolean; onCancel: () => void; onSend: () => void }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={t.recording}>
      <button type="button" onClick={onCancel} disabled={busy} aria-label={t.cancelRecording} title={t.cancelRecording} className="grid size-11 shrink-0 place-items-center rounded-full text-danger hover:bg-danger-50 disabled:opacity-40">
        <Trash2 className="size-5" aria-hidden="true" />
      </button>
      <p className="flex min-h-11 flex-1 items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-navy" role="status">
        <span aria-hidden="true" className="size-3 shrink-0 animate-pulse rounded-full bg-danger" />
        <span className="font-semibold tabular-nums" dir="ltr">{clock(seconds)}</span>
        <span className="truncate text-sm text-ink-muted">{t.recording}</span>
      </p>
      <button type="button" onClick={onSend} disabled={busy} aria-label={t.sendVoice} title={t.sendVoice} className="grid size-11 shrink-0 place-items-center rounded-full bg-royal-fill text-white transition-opacity hover:bg-navy-800 disabled:opacity-40">
        <SendHorizontal className="size-5 rtl:-scale-x-100" aria-hidden="true" />
      </button>
    </div>
  );
}
