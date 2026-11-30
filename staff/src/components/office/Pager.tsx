import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fmt } from "@/i18n/format";
import type { OfficeLabels } from "./types";

/** Previous and next links for a list that comes in pages. Nothing is shown when everything fits on one page. */
export function Pager({ page, pageSize, total, hrefFor, labels }: { page: number; pageSize: number; total: number; hrefFor: (page: number) => string; labels: OfficeLabels }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const c = labels.office.common;
  const link = "inline-flex min-h-11 items-center gap-1 rounded-xl px-4 text-sm font-semibold text-navy ring-1 ring-inset ring-line hover:bg-surface";
  return (
    <nav aria-label={fmt(c.page, { n: page, m: pages })} className="flex flex-wrap items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={link}>
          <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          {c.previous}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-ink-muted" dir="ltr">
        {fmt(c.page, { n: page, m: pages })}
      </span>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className={link}>
          {c.next}
          <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
