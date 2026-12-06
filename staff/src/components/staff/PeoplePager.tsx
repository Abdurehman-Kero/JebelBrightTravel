"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { fmt, formatNumber, isolate } from "@/i18n/format";
import type { PeoplePage } from "./people-page";
import type { StaffLabels } from "./types";

const square = "grid size-10 place-items-center rounded-xl text-sm font-semibold ring-1 ring-inset transition-colors";

/** "Showing 1–7 of 7 people" and the page buttons under the list (the owner's design). With one page the buttons are simply the one current page. */
export function PeoplePager({ t, locale, view, onPage }: { t: StaffLabels; locale: Locale; view: PeoplePage<unknown>; onPage: (page: number) => void }) {
  const s = t.staffAdmin.list;
  const range = view.from === view.to ? String(view.from) : `${view.from}–${view.to}`;
  const numbers = Array.from({ length: view.pages }, (_, index) => index + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1">
      <p className="text-[0.95rem] text-night">{fmt(s.showing, { range: isolate(range, locale), total: formatNumber(view.total, locale) })}</p>
      <nav aria-label={s.pages} className="flex items-center gap-2">
        <button type="button" onClick={() => onPage(view.page - 1)} disabled={view.page <= 1} aria-label={s.previous} className={`${square} bg-white text-navy ring-line hover:bg-surface disabled:text-ink-muted/50 disabled:hover:bg-white`}>
          <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
        {numbers.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onPage(number)}
            aria-label={fmt(s.page, { n: number })}
            aria-current={number === view.page ? "page" : undefined}
            className={`${square} ${number === view.page ? "bg-royal-badge text-white ring-royal-badge" : "bg-white text-navy ring-line hover:bg-surface"}`}
          >
            {formatNumber(number, locale)}
          </button>
        ))}
        <button type="button" onClick={() => onPage(view.page + 1)} disabled={view.page >= view.pages} aria-label={s.next} className={`${square} bg-white text-navy ring-line hover:bg-surface disabled:text-ink-muted/50 disabled:hover:bg-white`}>
          <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
