import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, CircleHelp, ExternalLink, FileText, Images, Layers, Map as MapIcon, Megaphone, MessageSquareQuote, Phone, Video, type LucideIcon } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { PageHeader } from "@/components/ui/primitives";
import { buttonOutline } from "@/components/staff/styles";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.website.title };
}

type Counted = { published?: boolean; status?: string; shown?: boolean };
const sections: { key: "departures" | "levels" | "tours" | "gallery" | "videos" | "stories" | "offers" | "faq" | "texts" | "contact"; Icon: LucideIcon; list: string | null }[] = [
  { key: "departures", Icon: CalendarDays, list: "departures" },
  { key: "levels", Icon: Layers, list: "levels" },
  { key: "tours", Icon: MapIcon, list: "tours" },
  { key: "gallery", Icon: Images, list: "gallery" },
  { key: "videos", Icon: Video, list: "videos" },
  { key: "stories", Icon: MessageSquareQuote, list: "stories" },
  { key: "offers", Icon: Megaphone, list: "offers" },
  { key: "faq", Icon: CircleHelp, list: "faq" },
  { key: "texts", Icon: FileText, list: null },
  { key: "contact", Icon: Phone, list: null },
];

// The Website area: everything the public website shows that people keep up to date. One card per kind of content, with how many
// items are on the website now. For the CEO and for staff the CEO gave the area to (staff have it by default).
export default async function WebsitePage() {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  if (!canAccess(user, "website")) notFound();
  const siteUrl = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const counts = await Promise.all(sections.map(async ({ list }) => (list ? ((await staffApiGet<Counted[]>(`/api/staff/admin/website/${list}`)) ?? []) : null)));

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.website.title} subtitle={t.website.subtitle}>
        <a href={`${siteUrl}/${locale}`} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
          <ExternalLink className="size-4" aria-hidden="true" />
          {t.website.open}
        </a>
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ key, Icon }, index) => {
          const items = counts[index];
          const shown = items ? items.filter((item) => item.published === true || item.shown === true || item.status === "published").length : null;
          return (
            <li key={key}>
              <Link href={`/website/${key}`} className="group flex h-full flex-col gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-pop hover:ring-sky">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid grid-cols-1 size-12 place-items-center rounded-xl bg-sky-50 text-sky-700">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <ArrowRight className="size-5 text-ink-muted transition-colors group-hover:text-navy rtl:-scale-x-100" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy">{t.website.sections[key].title}</h2>
                  <p className="mt-1 text-sm text-ink-muted">{t.website.sections[key].text}</p>
                </div>
                {items && shown !== null && <p className="mt-auto text-sm font-semibold text-sky-700">{fmt(t.website.counts, { n: shown, m: items.length })}</p>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
