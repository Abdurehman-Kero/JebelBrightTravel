"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import type { InboxMessage, InboxRequest, InboxTab } from "@/components/office/types";
import type { Locale } from "@/i18n/config";
import { InboxCard } from "./InboxCard";
import type { InboxLabels } from "./types";

type Props = { items: (InboxRequest | InboxMessage)[]; tab: InboxTab; t: InboxLabels; locale: Locale; meId: string; isAdmin: boolean };

/**
 * The cards of one Inbox tab. One action runs at a time; after each the page is read again, so the lists, the counts and the sidebar badge are
 * always the real ones.
 */
export function InboxList({ items, tab, t, locale, meId, isAdmin }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ id: string; text: string }>();

  async function act(id: string, path: string, body?: unknown) {
    if (busy) return false;
    setBusy(id);
    setProblem(undefined);
    const result = await requestJson("POST", `/api/staff/inbox/${path}`, body);
    setBusy(null);
    if (result.kind !== "ok") {
      setProblem({ id, text: officeErrorMessage(result, { office: t.office, auth: t.auth }) });
      return false;
    }
    router.refresh();
    return true;
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:gap-5">
      {items.map((item) => (
        <li key={`${tab}-${item.id}`}>
          <InboxCard
            item={item}
            tab={tab}
            t={t}
            locale={locale}
            meId={meId}
            isAdmin={isAdmin}
            busy={busy}
            problem={problem?.id === item.id ? problem.text : undefined}
            act={act}
            onProblem={(text) => setProblem(text ? { id: item.id, text } : undefined)}
          />
        </li>
      ))}
    </ul>
  );
}
