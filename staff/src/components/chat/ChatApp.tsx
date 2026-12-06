"use client";

import { useSearchParams } from "next/navigation";
import { MessagesSquare } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Conversation } from "./Conversation";
import { PeopleList } from "./PeopleList";
import type { ChatActions, ChatLabels, ChatPerson } from "./types";
import { useChat } from "./useChat";

/**
 * The Chat screen, laid out like Telegram: the team on the left (all of it, from the first day), the open conversation on the right. On a phone
 * one of the two fills the screen, and Back returns to the list. Which conversation is open lives in the address (`/chat?with=<id>`), so a refresh,
 * the browser's Back button and a link all do the natural thing; opening someone does not reload anything.
 */
export function ChatApp({ initialPeople, locale, t }: { initialPeople: ChatPerson[]; locale: Locale; t: ChatLabels }) {
  const asked = useSearchParams().get("with");
  const chat = useChat(initialPeople, asked && initialPeople.some((person) => person.id === asked) ? asked : null);
  const { people, conversation, now } = chat;
  const open = people.find((person) => person.id === (conversation?.id ?? null)) ?? null;
  const openId = asked && people.some((person) => person.id === asked) ? asked : null;

  const go = (id: string | null) => window.history.pushState(null, "", id ? `/chat?with=${id}` : "/chat");
  const actions: ChatActions | null = open && {
    send: (body, reply) => chat.send(open.id, body, reply),
    sendFile: (file, options) => chat.sendFile(open.id, file, options),
    older: () => void chat.loadOlder(open.id),
    until: (target) => chat.loadUntil(open.id, target),
    edit: (message, body) => chat.edit(open.id, message, body),
    remove: (message, scope) => chat.remove(open.id, message, scope),
    clear: (alsoThem) => chat.clear(open.id, alsoThem),
    pin: (messageId, on) => chat.pin(open.id, messageId, on),
    forward: async (message, toId) => {
      const ok = await chat.forward(message.id, toId);
      if (ok) go(toId);
      return ok;
    },
  };

  return (
    <div className="h-[calc(100dvh-8rem)] min-h-[26rem] overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line md:grid md:grid-cols-[19rem_minmax(0,1fr)] lg:h-[calc(100dvh-10.25rem)] lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className={`h-full min-h-0 border-line md:flex md:flex-col md:border-e ${openId ? "hidden" : "flex flex-col"}`}>
        <PeopleList people={people} openId={openId} now={now} locale={locale} t={t} onOpen={go} />
      </div>
      <div className={`h-full min-h-0 md:flex md:flex-col ${openId ? "flex flex-col" : "hidden"}`}>
        {open && actions && openId ? (
          <Conversation key={open.id} person={open} people={people} state={conversation} now={now} locale={locale} t={t} onClose={() => go(null)} actions={actions} />
        ) : (
          <div className="hidden h-full place-items-center bg-surface px-8 text-center md:grid">
            <div className="max-w-sm">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-white text-sky-700 shadow-card ring-1 ring-line">
                <MessagesSquare className="size-8" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-navy">{t.pickTitle}</h2>
              <p className="mt-2 text-ink-muted">{t.pickText}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
