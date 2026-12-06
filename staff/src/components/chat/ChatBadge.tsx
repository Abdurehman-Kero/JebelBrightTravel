"use client";

import { useSyncExternalStore } from "react";
import { fmt } from "@/i18n/format";
import { chatUnreadSnapshot, subscribeChatUnread } from "./unread-store";

/** The number of unread chat messages, as the small round badge of the navigation (nothing when there are none). `initial` is what the server knew when it drew the page. */
export function ChatBadge({ initial, label, className }: { initial: number; label: string; className: string }) {
  const count = useSyncExternalStore(subscribeChatUnread, () => chatUnreadSnapshot(initial), () => initial);
  if (count <= 0) return null;
  return (
    <span className={className} dir="ltr" role="img" aria-label={fmt(label, { n: count })}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
