import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { canAccess, pageTextGroups } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { ContactForm } from "@/components/website/ContactForm";
import { DeparturesManager } from "@/components/website/DeparturesManager";
import { FaqManager } from "@/components/website/FaqManager";
import { GalleryManager } from "@/components/website/GalleryManager";
import { LevelsManager } from "@/components/website/LevelsManager";
import { OffersManager } from "@/components/website/OffersManager";
import { PageTextsManager } from "@/components/website/PageTextsManager";
import { StoriesManager } from "@/components/website/StoriesManager";
import { TourPlaces } from "@/components/website/TourPlaces";
import { ToursManager } from "@/components/website/ToursManager";
import type { DepartureItem, FaqItem, GalleryItem, LevelItem, OfferItem, PageTextEntry, SiteDetails, StoryItem, TourItem, VideoItem, WebsiteLabels } from "@/components/website/types";
import { VideosManager } from "@/components/website/VideosManager";
import { buttonOutline } from "@/components/staff/styles";
import { PageHeader } from "@/components/ui/primitives";

const sections = ["departures", "levels", "tours", "gallery", "videos", "stories", "offers", "faq", "texts", "contact"] as const;
type Section = (typeof sections)[number];
const isSection = (value: string): value is Section => (sections as readonly string[]).includes(value);
/** Where the public website shows each kind of content, for the "See it on the website" link. */
const publicPath: Record<Section, string> = { departures: "/umrah#plan", levels: "/umrah#plan", tours: "/tours", gallery: "/gallery", videos: "#videos", stories: "#stories-title", offers: "#announcements", faq: "/faq", texts: "/about", contact: "/contact" };

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  if (!isSection(section)) return {};
  const { t } = await getDictionary();
  return { title: t.website.sections[section].title };
}

// One kind of website content: the list with its add and edit forms. Anyone without the Website area gets the same
// "not found" as a made-up address.
export default async function WebsiteSectionPage({ params }: Props) {
  const [{ section }, { locale, t }, { user }] = await Promise.all([params, getDictionary(), requireSession()]);
  if (!isSection(section) || !canAccess(user, "website")) notFound();
  const labels: WebsiteLabels = { website: t.website, services: t.services, auth: { errors: t.auth.errors } };
  const siteUrl = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const get = <T,>(path: string, fallback: T) => staffApiGet<T>(`/api/staff/admin/website/${path}`).then((data) => data ?? fallback);

  return (
    <div className="grid max-w-3xl grid-cols-1 gap-5 lg:gap-6">
      <Link href="/website" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.website.common.back}
      </Link>
      <PageHeader title={t.website.sections[section].title} subtitle={t.website.sections[section].text}>
        <a href={`${siteUrl}/${locale}${publicPath[section]}`} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
          <ExternalLink className="size-4" aria-hidden="true" />
          {t.website.common.viewOnSite}
        </a>
      </PageHeader>
      {section === "departures" && <DeparturesManager labels={labels} locale={locale} levels={await get<LevelItem[]>("levels", [])} initial={await get<DepartureItem[]>("departures", [])} />}
      {section === "levels" && <LevelsManager labels={labels} initial={await get<LevelItem[]>("levels", [])} />}
      {section === "tours" && (
        <>
          <ToursManager labels={labels} initial={await get<TourItem[]>("tours", [])} />
          <TourPlaces labels={labels} initial={(await get<{ places: string[] }>("tour-places", { places: [] })).places} />
        </>
      )}
      {section === "gallery" && <GalleryManager labels={labels} initial={await get<GalleryItem[]>("gallery", [])} />}
      {section === "videos" && <VideosManager labels={labels} initial={await get<VideoItem[]>("videos", [])} />}
      {section === "stories" && <StoriesManager labels={labels} initial={await get<StoryItem[]>("stories", [])} />}
      {section === "offers" && <OffersManager labels={labels} locale={locale} initial={await get<OfferItem[]>("offers", [])} />}
      {section === "faq" && <FaqManager labels={labels} initial={await get<FaqItem[]>("faq", [])} />}
      {section === "texts" && <PageTextsManager labels={labels} groups={pageTextGroups} initial={await get<PageTextEntry[]>("texts", [])} />}
      {section === "contact" && <ContactForm labels={labels} initial={await get<SiteDetails>("site", { phones: [], emails: [], address: null, mapUrl: null, hours: null, socials: {}, licenseNumber: null })} />}
    </div>
  );
}
