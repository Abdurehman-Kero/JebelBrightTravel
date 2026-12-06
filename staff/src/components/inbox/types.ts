import type { Dictionary } from "@/i18n/dictionaries/en";

/** The texts the Inbox needs. The cards are client components, so only these parts of the dictionary are sent to the browser. */
export type InboxLabels = Pick<Dictionary, "inbox" | "timer" | "common" | "services"> & { office: Dictionary["office"]; auth: Pick<Dictionary["auth"], "errors"> };

/** One action on a card: the API path under `/api/staff/inbox/` and what is sent. */
export type InboxAct = (id: string, path: string, body?: unknown) => Promise<boolean>;
