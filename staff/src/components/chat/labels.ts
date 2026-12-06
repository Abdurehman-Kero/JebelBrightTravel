import type { Dictionary } from "@/i18n/dictionaries/en";
import type { ChatLabels } from "./types";

export const chatLabels = (t: Dictionary): ChatLabels => ({ ...t.chat, roles: t.roles, time: t.common.time });
