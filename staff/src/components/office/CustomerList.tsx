import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { formatDate, initialsOf } from "@/i18n/format";
import { serviceLabelKey } from "@/components/website/types";
import { StageBadge } from "./chips";
import { dayOf } from "./format";
import type { CustomerListItem, OfficeLabels } from "./types";

const grid = "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_7rem_5.5rem_minmax(0,1.8fr)_1.5rem] md:items-center md:gap-4";

/** The customers as one row each: a card on phones, a table-like row from `md`. Every row opens the customer, in a window over the list. */
export function CustomerList({ items, labels, locale }: { items: CustomerListItem[]; labels: OfficeLabels; locale: Locale }) {
  const c = labels.office.customers;
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div aria-hidden="true" className={`hidden border-b border-line bg-surface px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted ${grid}`}>
        <span>{c.colName}</span>
        <span>{c.colPhone}</span>
        <span>{c.colLanguage}</span>
        <span>{c.colBookings}</span>
        <span>{c.colLast}</span>
        <span />
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/customers/${item.id}`} scroll={false} className={`group grid gap-1.5 px-4 py-3.5 transition-colors hover:bg-sky-50/60 ${grid}`}>
              <span className="flex min-w-0 items-center gap-3">
                <Avatar initials={initialsOf(item.name)} />
                <span className="min-w-0">
                  <span dir="auto" className="block truncate font-semibold text-navy">
                    {item.name}
                  </span>
                  {item.email && (
                    <span dir="ltr" className="block truncate text-sm text-ink-muted">
                      {item.email}
                    </span>
                  )}
                </span>
              </span>
              <span dir="ltr" className="text-start text-sm text-navy md:text-base">
                {item.phone}
              </span>
              <span className="text-sm text-ink-muted">{labels.office.languages[item.language]}</span>
              <span className="text-sm font-semibold text-navy">{item.bookingCount}</span>
              <span className="flex flex-wrap items-center gap-2">
                {item.lastBooking ? (
                  <>
                    <span className="text-sm text-navy">{labels.services[serviceLabelKey[item.lastBooking.serviceKey]]}</span>
                    <StageBadge stage={item.lastBooking.stage} labels={labels} />
                    <span className="text-sm text-ink-muted">{formatDate(dayOf(item.lastBooking.requestReceivedAt), locale)}</span>
                  </>
                ) : (
                  <span className="text-sm text-ink-muted">-</span>
                )}
              </span>
              <ChevronRight className="hidden size-5 text-ink-muted transition-colors group-hover:text-navy md:block rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
