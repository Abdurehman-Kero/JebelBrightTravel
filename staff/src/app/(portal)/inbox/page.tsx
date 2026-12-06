import type { Metadata } from "next";
import Link from "next/link";
import { InboxList } from "@/components/inbox/InboxList";
import type { InboxPage, InboxTab } from "@/components/office/types";
import { Card } from "@/components/ui/primitives";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";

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
    `inline-flex min-h-11 items-center gap-2 rounded-full ps-3.5 pe-2 text-[0.8rem] font-semibold ring-1 transition-colors sm:gap-3.5 sm:ps-5 sm:pe-3 sm:text-sm ${active ? "bg-night-btn text-white ring-night-btn" : "bg-white text-night ring-line hover:ring-royal"}`;

  return (
    <div className="grid max-w-[76rem] grid-cols-1 gap-5 lg:-mt-3">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-night sm:text-[2.75rem] sm:leading-tight">{t.inbox.title}</h1>
        <p className="mt-1 text-ink-muted sm:text-lg">{t.inbox.subtitle}</p>
      </div>
      <nav aria-label={t.inbox.tabsLabel}>
        <ul className="flex flex-wrap gap-2 px-0.5 py-0.5 sm:gap-3.5">
          {tabs.map((candidate) => (
            <li key={candidate}>
              <Link href={`/inbox?tab=${candidate}`} aria-current={candidate === tab ? "page" : undefined} className={pill(candidate === tab)}>
                {t.office.inbox.tabs[candidate]}
                {data && (
                  <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${candidate === tab ? "bg-white text-night-btn" : "bg-blue-50 text-night"}`} dir="ltr">
                    {data.counts[candidate]}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {!data ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : data.items.length === 0 ? (
        <Card className="p-6 text-ink-muted">{t.inbox.empty}</Card>
      ) : (
        <InboxList
          items={data.items}
          tab={tab}
          t={{ inbox: t.inbox, timer: t.timer, common: t.common, services: t.services, office: t.office, auth: { errors: t.auth.errors } }}
          locale={locale}
          meId={user.id}
          isAdmin={user.role === "admin"}
        />
      )}
    </div>
  );
}
