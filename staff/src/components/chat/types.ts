import type { Dictionary } from "@/i18n/dictionaries/en";

/** Everything the chat screens say: the `chat` words plus the two role names and the "5 min ago" labels (a client component never gets the whole dictionary). */
export type ChatLabels = Dictionary["chat"] & { roles: Dictionary["roles"]; time: Dictionary["common"]["time"] };

export type ChatRole = "admin" | "staff";

/** Someone on my list: what the API's `GET /api/staff/chat/people` sends (a copy of its shape: client components never import `@jebel/shared`). */
export type ChatPerson = {
  id: string;
  name: string;
  role: ChatRole;
  online: boolean;
  lastSeenAt: string | null;
  unread: number;
  last: { body: string; mine: boolean; createdAt: string; read: boolean } | null;
};

export type ChatMessage = {
  id: string;
  mine: boolean;
  body: string;
  createdAt: string;
  /** For my own messages: the other person has opened the conversation (two ticks). */
  read: boolean;
  replyTo: { id: string; mine: boolean; body: string } | null;
  /** Shown at once while it travels to the API; replaced by the saved message. */
  pending?: boolean;
};
