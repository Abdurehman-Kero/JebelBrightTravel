"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { AddPersonForm } from "./AddPersonForm";
import { InviteResult } from "./InviteResult";
import { PersonCard } from "./PersonCard";
import { buttonPrimary } from "./styles";
import type { AreaText, Delivery, Person, StaffLabels } from "./types";

/**
 * The Settings screen for the CEO: add a person, see everyone, change what each can open, send a new link, deactivate.
 * The list comes from the server on load; after that it follows the answers of the changes (no reload needed).
 */
export function StaffAdminPanel({ t, locale, areaText, initial, selfId }: { t: StaffLabels; locale: Locale; areaText: AreaText; initial: Person[]; selfId: string }) {
  const s = t.staffAdmin;
  const [people, setPeople] = useState(initial);
  const [adding, setAdding] = useState(initial.length <= 1);
  const [sent, setSent] = useState<{ person: Person; delivery: Delivery }>();

  const replace = (person: Person) => setPeople((list) => list.map((entry) => (entry.id === person.id ? person : entry)));

  return (
    <div className="grid grid-cols-1 gap-5">
      {sent && <InviteResult t={t} locale={locale} person={sent.person} delivery={sent.delivery} onClose={() => setSent(undefined)} />}

      {adding ? (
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
      ) : (
        <div>
          <button type="button" onClick={() => setAdding(true)} className={buttonPrimary}>
            <Plus className="size-5" aria-hidden="true" />
            {s.add.button}
          </button>
        </div>
      )}

      <section aria-labelledby="people-title" className="grid grid-cols-1 gap-3">
        <div>
          <h2 id="people-title" className="text-lg font-bold text-navy">
            {s.list.title} ({people.length})
          </h2>
          <p className="mt-0.5 text-sm text-ink-muted">{s.list.resendHelp}</p>
        </div>
        {people.length === 0 ? (
          <p className="text-ink-muted">{s.list.empty}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {people.map((person) => (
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
        )}
      </section>
    </div>
  );
}
