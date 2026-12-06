import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import type { ActivityItem } from "@/components/bookings/types";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ActivityList } from "./ActivityList";

/** The last five things anyone did on the bookings, with the way to the whole list. */
export function RecentActivity({ t, locale, items }: { t: Dictionary; locale: Locale; items: ActivityItem[] }) {
  const a = t.today.activity;
  return (
    <Card className="p-4 sm:px-6 sm:py-5">
      <div className="mb-2 flex items-center gap-3">
        <Zap className="size-7 shrink-0 fill-royal text-royal" aria-hidden="true" />
        <h2 className="min-w-0 flex-1 text-lg font-bold leading-tight text-night sm:text-xl">{a.title}</h2>
        <Link href="/activity" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-royal hover:underline sm:text-base">
          {a.seeAll}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
      {items.length === 0 ? <p className="text-ink-muted">{a.empty}</p> : <ActivityList t={t} locale={locale} items={items} />}
    </Card>
  );
}
