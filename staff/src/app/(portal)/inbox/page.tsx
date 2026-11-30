import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { InboxCards } from "@/components/office/InboxList";
import type { InboxPage, InboxTab } from "@/components/office/types";
import { Card, PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.inbox };
}

const tabs: InboxTab[] = ["price", "hajj", "followup", "messages", "sent"];

// The Inbox, for the CEO and every member of staff: what customers sent from the website ("Ask for your price"), Hajj pre-registrations,
// messages, and the requests whose price was sent. Real data. Staff call or chat, take a request, record the price they sent, or close it.
export default async function InboxPageRoute({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  const raw = params.tab;
  const tab = tabs.find((candidate) => candidate === raw) ?? "price";
  const data = await staffApiGet<InboxPage>(`/api/staff/inbox?tab=${tab}`);
  const pill = (active: boolean) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:ring-sky"}`;

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.inbox.title} subtitle={t.inbox.subtitle} />
      <nav aria-label={t.inbox.tabsLabel}>
        <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((candidate) => (
            <li key={candidate} className="shrink-0">
              <Link href={`/inbox?tab=${candidate}`} aria-current={candidate === tab ? "page" : undefined} className={pill(candidate === tab)}>
                {t.office.inbox.tabs[candidate]}
                {data && (
                  <span className={`rounded-full px-2 text-xs font-bold ${candidate === tab ? "bg-white/20 text-white" : "bg-surface text-ink-muted"}`} dir="ltr">
                    {data.counts[candidate]}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {tab === "price" && <p className="-mt-1 text-sm text-ink-muted">{t.inbox.rule}</p>}
      {!data ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : data.items.length === 0 ? (
        <Card className="p-6 text-ink-muted">{t.inbox.empty}</Card>
      ) : (
        <InboxCards items={data.items} tab={tab} t={t} locale={locale} meId={user.id} isAdmin={user.role === "admin"} />
      )}
    </div>
  );
}
