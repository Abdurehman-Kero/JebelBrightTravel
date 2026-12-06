import type { Locale } from "@/i18n/config";
import { dayAndMonth, formatDate } from "@/i18n/format";
import type { ChatAttachment, ChatLabels, ChatMessage, ChatPreviewFile } from "./types";

// Times are shown on the agency's clock (Addis Ababa, UTC+3, no daylight saving), the same on every device, in 24 hours with digits 0-9
// (the same in all four languages, and no 12-hour clock to confuse with the Ethiopian one).
const ADDIS_MS = 3 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const addis = (ms: number) => new Date(ms + ADDIS_MS);

/** The agency's date of a moment: "2026-12-06". */
export const addisDay = (ms: number): string => addis(ms).toISOString().slice(0, 10);

/** "14:42". */
export function timeOfDay(iso: string): string {
  const date = addis(Date.parse(iso));
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

/** The heading above a day of messages: Today, Yesterday, or the date. Without a clock reading yet (the first render) it is the date. */
export function dayHeading(iso: string, now: number | null, locale: Locale, t: Pick<ChatLabels, "today" | "yesterday">): string {
  const day = addisDay(Date.parse(iso));
  if (now !== null) {
    if (day === addisDay(now)) return t.today;
    if (day === addisDay(now - 24 * 60 * 60 * 1000)) return t.yesterday;
  }
  return formatDate(day, locale);
}

/** The small time in the people list: the time of day for today, otherwise "6 Dec". */
export function listTime(iso: string, now: number | null, locale: Locale): string {
  const day = addisDay(Date.parse(iso));
  if (now === null || day === addisDay(now)) return timeOfDay(iso);
  const { day: d, month } = dayAndMonth(day, locale);
  return locale === "om" ? `${month} ${d}` : `${d} ${month}`;
}

/** The messages split into one group per day, in order. */
export function groupByDay(messages: ChatMessage[]): { day: string; items: ChatMessage[] }[] {
  const groups: { day: string; items: ChatMessage[] }[] = [];
  for (const message of messages) {
    const day = addisDay(Date.parse(message.createdAt));
    const last = groups.at(-1);
    if (last?.day === day) last.items.push(message);
    else groups.push({ day, items: [message] });
  }
  return groups;
}

/** The first message from the other person that this person has not read yet: where the "Unread messages" line goes. */
export const firstUnreadId = (messages: ChatMessage[]): string | null => messages.find((message) => !message.mine && !message.read)?.id ?? null;

/** Puts a freshly read page of the newest messages after the older ones already on the screen, and keeps what is still being sent. */
export function mergeMessages(current: ChatMessage[], latest: ChatMessage[]): ChatMessage[] {
  const first = latest[0];
  const older = first ? current.filter((message) => !message.pending && message.createdAt < first.createdAt) : [];
  const seen = new Set(latest.map((message) => message.id));
  const sending = current.filter((message) => message.pending && !seen.has(message.id));
  return [...older, ...latest, ...sending];
}

/** Online, or when they were last seen ("last seen 5 min ago"), or that they have not been seen yet. Needs a clock reading, so the first render shows neither. */
export function presenceText(person: { online: boolean; lastSeenAt: string | null }, now: number | null, t: Pick<ChatLabels, "online" | "lastSeen" | "neverSeen">, ago: (minutes: number) => string, fill: (template: string, time: string) => string): string | null {
  if (now === null) return null;
  if (person.online) return t.online;
  if (!person.lastSeenAt) return t.neverSeen;
  return fill(t.lastSeen, ago(Math.max(0, Math.floor((now - Date.parse(person.lastSeenAt)) / 60_000))));
}

/** The most a file or a voice note may weigh (the API refuses more, so the screen says so before sending). */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
/** The longest recording; it is sent by itself when it gets there. */
export const MAX_RECORD_SECONDS = 5 * 60;

/** "340 B", "12.4 KB", "3.1 MB": digits 0-9 in every language, like the clock. */
export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "0:07", "12:30": the length of a voice note or the time of a recording. */
export function clock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
}

/** A message's file as the one-line preview names it (the quote of a reply and the people list use the same words). */
export const previewFile = (attachment: ChatAttachment | null): ChatPreviewFile | null => (attachment ? { kind: attachment.kind === "voice" ? "voice" : attachment.image ? "image" : "file", name: attachment.name } : null);

/** What a message is in one line: its text, or for a voice note, a picture or a file the word for it (a file shows its name). */
export function previewText(preview: { body: string; attachment: ChatPreviewFile | null }, t: Pick<ChatLabels, "voiceMessage" | "photoLabel">): string {
  if (preview.body) return preview.body;
  const file = preview.attachment;
  if (!file) return "";
  return file.kind === "voice" ? t.voiceMessage : file.kind === "image" ? t.photoLabel : file.name;
}
