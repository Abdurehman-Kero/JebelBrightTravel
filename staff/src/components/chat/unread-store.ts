import { getJson } from "@/components/auth/api";

// How many chat messages are waiting for this person: one number the sidebar, the phone's bottom bar and the Chat screen all show. It is
// read from the API every 20 seconds while a badge is on the screen and the tab is visible (the Chat screen sets it at once when it knows better),
// so a message shows up on the badge without anyone reloading the page.

const EVERY_MS = 20_000;
let count: number | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

export const chatUnreadSnapshot = (fallback: number): number => count ?? fallback;

export function setChatUnread(value: number): void {
  if (value === count) return;
  count = value;
  for (const listener of listeners) listener();
}

async function poll(): Promise<void> {
  if (document.visibilityState !== "visible") return;
  const result = await getJson<{ unread: number }>("/api/staff/chat/unread");
  if (result.kind === "ok" && typeof result.data?.unread === "number") setChatUnread(result.data.unread);
}

const onShow = () => {
  if (document.visibilityState === "visible") void poll();
};

/** For `useSyncExternalStore`: the first badge on the screen starts the reading, the last one stops it. */
export function subscribeChatUnread(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = setInterval(() => void poll(), EVERY_MS);
    document.addEventListener("visibilitychange", onShow);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    }
  };
}
