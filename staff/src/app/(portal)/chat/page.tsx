import type { Metadata } from "next";
import { chatLabels } from "@/components/chat/labels";
import { ChatApp } from "@/components/chat/ChatApp";
import type { ChatPerson } from "@/components/chat/types";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.chat.title };
}

/** Chat: the CEO and every staff member, one-to-one, like Telegram. Open to everyone who signs in; the screen reads and writes through the API. */
export default async function ChatPage() {
  const [{ locale, t }] = await Promise.all([getDictionary(), requireSession()]);
  const people = (await staffApiGet<ChatPerson[]>("/api/staff/chat/people")) ?? [];
  return (
    <>
      <h1 className="sr-only">{t.chat.title}</h1>
      <ChatApp initialPeople={people} locale={locale} t={chatLabels(t)} />
    </>
  );
}
