import Image from "next/image";
import { Download, FileText } from "lucide-react";
import { fmt } from "@/i18n/format";
import { fileSize } from "./chat-format";
import type { ChatAttachment, ChatLabels } from "./types";
import { VoicePlayer } from "./VoicePlayer";

type Props = { messageId: string; attachment: ChatAttachment; mine: boolean; pending: boolean; t: ChatLabels };

/** The address of a message's file: only the two people of the conversation can open it. */
export const chatFileUrl = (messageId: string) => `/api/staff/chat/messages/${messageId}/file`;

/**
 * What a message carries: a voice message with its player, a picture shown inside the message (a tap opens it whole in a new tab), or any other file as
 * a card with its name and size that downloads when tapped. While the message is still being sent there is no address yet, so nothing can be opened.
 */
export function Attachment({ messageId, attachment, mine, pending, t }: Props) {
  const url = pending ? null : chatFileUrl(messageId);
  if (attachment.kind === "voice") return <VoicePlayer src={url} seconds={attachment.seconds ?? 1} mine={mine} t={t} />;
  if (attachment.image && url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={fmt(t.openPicture, { name: attachment.name })} className="relative block h-52 w-64 max-w-full overflow-hidden rounded-lg bg-surface">
        <Image src={url} alt={attachment.name} fill unoptimized sizes="256px" className="object-cover" />
      </a>
    );
  }
  const body = (
    <>
      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${mine ? "bg-white/20" : "bg-royal-badge/10 text-royal-badge"}`}>
        <FileText className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate font-semibold">{attachment.name}</span>
        <span className={`block text-xs ${mine ? "text-white/80" : "text-ink-muted"}`} dir="ltr">{fileSize(attachment.size)}</span>
      </span>
      {url && <Download className="size-4 shrink-0" aria-hidden="true" />}
    </>
  );
  return url ? (
    <a href={`${url}?download=1`} download={attachment.name} aria-label={fmt(t.downloadFile, { name: attachment.name })} className="flex w-64 max-w-full items-center gap-3 rounded-lg py-1 hover:opacity-90">
      {body}
    </a>
  ) : (
    <div className="flex w-64 max-w-full items-center gap-3 py-1">{body}</div>
  );
}
