"use client";

import { useState } from "react";
import { Plus, UsersRound } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { AddPersonForm } from "./AddPersonForm";
import { InviteResult } from "./InviteResult";
import { PeoplePager } from "./PeoplePager";
import { PersonCard } from "./PersonCard";
import { StaffBanner } from "./StaffBanner";
import { pageOfPeople } from "./people-page";
import { buttonHero } from "./styles";
import type { AreaText, Delivery, Person, StaffLabels } from "./types";

/**
 * The Settings screen for the CEO (the owner's design): the banner with "Add a person", then everyone as rows, ten to a page.
 * The list comes from the server on load; after that it follows the answers of the changes (no reload needed).
 */
export function StaffAdminPanel({ t, locale, areaText, initial, selfId }: { t: StaffLabels; locale: Locale; areaText: AreaText; initial: Person[]; selfId: string }) {
  const s = t.staffAdmin;
  const [people, setPeople] = useState(initial);
  const [adding, setAdding] = useState(false);
  const [sent, setSent] = useState<{ person: Person; delivery: Delivery }>();
  const [page, setPage] = useState(1);
  const view = pageOfPeople(people, page);

  const replace = (person: Person) => setPeople((list) => list.map((entry) => (entry.id === person.id ? person : entry)));

  return (
    <div className="grid grid-cols-1 gap-6 lg:gap-8">
      <StaffBanner eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle}>
        <button type="button" aria-haspopup="dialog" onClick={() => setAdding(true)} className={buttonHero}>
          <Plus className="size-5" aria-hidden="true" />
          {s.add.button}
        </button>
      </StaffBanner>

      {sent && <InviteResult t={t} locale={locale} person={sent.person} delivery={sent.delivery} onClose={() => setSent(undefined)} />}
      {adding && (
        <AddPersonForm
          t={t}
          areaText={areaText}
          locale={locale}
          onCancel={() => setAdding(false)}
          onAdded={(person, delivery) => {
            setPeople((list) => [...list, person]);
            setSent({ person, delivery });
            setAdding(false);
            window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          }}
        />
      )}

      <section aria-labelledby="people-title" className="grid grid-cols-1 gap-4">
        <div className="flex items-start gap-3">
          <UsersRound className="mt-0.5 size-7 shrink-0 text-night" aria-hidden="true" />
          <div className="min-w-0">
            <h2 id="people-title" className="text-xl font-bold text-night">
              {s.list.title} ({people.length})
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted">{s.list.resendHelp}</p>
          </div>
        </div>
        {people.length === 0 ? (
          <p className="text-ink-muted">{s.list.empty}</p>
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-3.5">
              {view.items.map((person) => (
                <li key={person.id}>
                  <PersonCard
                    t={t}
                    locale={locale}
                    areaText={areaText}
                    person={person}
                    isSelf={person.id === selfId}
                    onChanged={replace}
                    onInvite={(who, delivery) => {
                      setSent({ person: who, delivery });
                      window.scrollTo({ top: 0, behavior: "auto" });
                    }}
                  />
                </li>
              ))}
            </ul>
            <PeoplePager t={t} locale={locale} view={view} onPage={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
