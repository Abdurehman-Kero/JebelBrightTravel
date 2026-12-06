"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { Check, CheckCheck, Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { fmt, initialsOf } from "@/i18n/format";
import { Avatar } from "@/components/ui/primitives";
import { listTime, previewText } from "./chat-format";
import type { ChatLabels, ChatPerson } from "./types";

type Props = { people: ChatPerson[]; openId: string | null; now: number | null; locale: Locale; t: ChatLabels; onOpen: (id: string) => void };

/** The left side: a search box and everyone on the team, the newest conversation first, each row with the last message, its time and what is unread. */
export function PeopleList({ people, openId, now, locale, t, onOpen }: Props) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle ? people.filter((person) => person.name.toLowerCase().includes(needle)) : people;

  const open = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return; // a new tab or window still works
    event.preventDefault();
    onOpen(id);
  };

  return (
    <section aria-label={t.people} className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line p-3">
        <label className="relative block">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[1.15rem] -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} className="h-11 w-full rounded-full border border-line bg-surface ps-10 pe-4 text-navy placeholder:text-ink-muted" />
        </label>
      </div>

      {people.length === 0 && <p className="p-6 text-center text-ink-muted">{t.alone}</p>}
      {people.length > 0 && shown.length === 0 && <p className="p-6 text-center text-ink-muted">{t.noMatch}</p>}

      <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {shown.map((person) => {
          const last = person.last;
          return (
            <li key={person.id}>
              <Link
                href={`/chat?with=${person.id}`}
                scroll={false}
                onClick={(event) => open(event, person.id)}
                aria-current={person.id === openId ? "true" : undefined}
                className="group flex min-h-[4.5rem] items-center gap-3 px-3 py-2.5 transition-colors hover:bg-surface aria-[current=true]:bg-royal-fill aria-[current=true]:hover:bg-royal-fill"
              >
                <span className="relative shrink-0">
                  <Avatar size="lg" initials={initialsOf(person.name)} solid={person.id === openId} />
                  {person.online && <span aria-hidden="true" className="absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full bg-success ring-2 ring-white group-aria-[current=true]:ring-royal-fill" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span dir="auto" className="truncate font-semibold text-navy group-aria-[current=true]:text-white">{person.name}</span>
                    {last && <span className="ms-auto shrink-0 text-xs text-ink-muted group-aria-[current=true]:text-white/80" dir="ltr">{listTime(last.createdAt, now, locale)}</span>}
                  </span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span dir="auto" className="flex min-w-0 flex-1 items-center gap-1 text-sm text-ink-muted group-aria-[current=true]:text-white/85">
                      {last?.mine && (last.read ? <CheckCheck className="size-4 shrink-0 text-sky-700 group-aria-[current=true]:text-sky-300" aria-label={t.statusSeen} /> : <Check className="size-4 shrink-0" aria-label={t.statusSent} />)}
                      <span className="truncate">
                        {last ? (
                          <>
                            {last.mine && <span className="text-navy group-aria-[current=true]:text-white">{t.you}: </span>}
                            {previewText(last, t)}
                          </>
                        ) : (
                          t.roles[person.role]
                        )}
                      </span>
                    </span>
                    {person.unread > 0 && (
                      <span role="img" aria-label={fmt(t.unreadCount, { n: person.unread })} dir="ltr" className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-royal-badge px-1.5 text-xs font-bold text-white group-aria-[current=true]:bg-white group-aria-[current=true]:text-royal-fill">
                        {person.unread > 99 ? "99+" : person.unread}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
