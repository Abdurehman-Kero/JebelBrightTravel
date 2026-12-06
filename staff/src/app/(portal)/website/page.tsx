import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, CircleHelp, ExternalLink, FileText, Images, Layers, Map as MapIcon, Megaphone, MessageSquareQuote, Phone, Video, type LucideIcon } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { getSiteUrl } from "@/lib/site-address";
import { pillOutline } from "@/components/inbox/styles";
import { SectionCard } from "@/components/website/SectionCard";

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
  const siteUrl = await getSiteUrl();
  const counts = await Promise.all(sections.map(async ({ list }) => (list ? ((await staffApiGet<Counted[]>(`/api/staff/admin/website/${list}`)) ?? []) : null)));

  return (
    <div className="grid max-w-[76rem] grid-cols-1 gap-5 lg:-mt-1">
      <div className="border-b border-line pb-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-night sm:text-[2.5rem] sm:leading-tight">{t.website.title}</h1>
          <a href={`${siteUrl}/${locale}`} target="_blank" rel="noopener noreferrer" className={pillOutline}>
            <ExternalLink className="size-4" aria-hidden="true" />
            {t.website.open}
          </a>
        </div>
        <p className="mt-1 text-night-soft sm:text-[1.05rem]">{t.website.subtitle}</p>
      </div>
      <ul className="grid grid-cols-1 gap-x-3 gap-y-4 md:grid-cols-2">
        {sections.map(({ key, Icon }, index) => {
          const items = counts[index];
          const shown = items ? items.filter((item) => item.published === true || item.shown === true || item.status === "published").length : null;
          return (
            <li key={key}>
              <SectionCard href={`/website/${key}`} Icon={Icon} title={t.website.sections[key].title} text={t.website.sections[key].text} counts={items && shown !== null ? fmt(t.website.counts, { n: shown, m: items.length }) : null} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
