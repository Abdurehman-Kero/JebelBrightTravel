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
  /** The sender changed the text afterwards. */
  edited: boolean;
  /** The message pinned to the top of the conversation. */
  pinned: boolean;
  /** A forwarded copy: the name of the person who first wrote it. */
  forwardedFrom: string | null;
  /** Shown at once while it travels to the API; replaced by the saved message. */
  pending?: boolean;
};

/** The message pinned at the top of a conversation (what the bar under the name shows). */
export type ChatPinned = { id: string; mine: boolean; body: string };

/** What the open conversation can do, already bound to that person (each one says whether it worked). */
export type ChatActions = {
  send: (body: string, replyTo: ChatMessage | null) => Promise<boolean>;
  older: () => void;
  /** Reads older pages until this message is on the screen. */
  until: (id: string) => Promise<boolean>;
  edit: (message: ChatMessage, body: string) => Promise<boolean>;
  remove: (message: ChatMessage, scope: "me" | "everyone") => Promise<boolean>;
  clear: (alsoThem: boolean) => Promise<boolean>;
  pin: (messageId: string, on: boolean) => Promise<boolean>;
  /** Copies the message into the other person's conversation and opens it. */
  forward: (message: ChatMessage, toId: string) => Promise<boolean>;
};
