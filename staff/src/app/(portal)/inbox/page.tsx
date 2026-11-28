import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get";
import { InboxList, InboxTabs, inboxKinds } from "@/components/inbox/InboxList";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.inbox };
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { t } = await getDictionary();
  const raw = (await searchParams).tab;
  const value = typeof raw === "string" ? raw : "";
  const tab = (inboxKinds as readonly string[]).includes(value) ? (value as (typeof inboxKinds)[number]) : "price";
  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.inbox.title} subtitle={t.inbox.subtitle} />
      <InboxTabs t={t} tab={tab} />
      {tab === "price" && <p className="-mt-1 text-sm text-ink-muted">{t.inbox.rule}</p>}
      <InboxList t={t} tab={tab} />
    </div>
  );
}
