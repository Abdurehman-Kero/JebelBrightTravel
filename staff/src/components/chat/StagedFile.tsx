import { FileText, X } from "lucide-react";
import { fileSize } from "./chat-format";
import type { ChatLabels } from "./types";

/** The file chosen to send, above the box: its name and size, and a button to take it away. The text typed in the box goes with it as its caption. */
export function StagedFile({ t, file, onRemove }: { t: ChatLabels; file: File; onRemove: () => void }) {
  return (
    <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface py-1.5 ps-3 pe-1 text-sm">
      <FileText className="size-5 shrink-0 text-royal-badge" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate font-semibold text-navy">{file.name}</span>
        <span className="block text-xs text-ink-muted" dir="ltr">{fileSize(file.size)}</span>
      </span>
      <button type="button" onClick={onRemove} aria-label={t.removeFile} title={t.removeFile} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-white sm:size-9">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
