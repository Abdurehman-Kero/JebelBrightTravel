import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { canAccess, pageTextGroups } from "@jebel/shared";
import { buttonOutline } from "@/components/staff/styles";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { getSiteUrl } from "@/lib/site-address";
import { ContactForm } from "./ContactForm";
import { DeparturesManager } from "./DeparturesManager";
import { FaqManager } from "./FaqManager";
import { GalleryManager } from "./GalleryManager";
import { LevelsManager } from "./LevelsManager";
import { OffersManager } from "./OffersManager";
import { PageTextsManager } from "./PageTextsManager";
import { StoriesManager } from "./StoriesManager";
import { TourPlaces } from "./TourPlaces";
import { ToursManager } from "./ToursManager";
import type { DepartureItem, FaqItem, GalleryItem, LevelItem, OfferItem, PageTextEntry, SiteDetails, StoryItem, TourItem, VideoItem, WebsiteLabels } from "./types";
import { VideosManager } from "./VideosManager";
import { publicPath, type WebsiteSection } from "./sections";

/** Opens the page of the public website that shows this kind of content. */
export async function ViewOnSite({ section }: { section: WebsiteSection }) {
  const [{ locale, t }, siteUrl] = await Promise.all([getDictionary(), getSiteUrl()]);
  return (
    <a href={`${siteUrl}/${locale}${publicPath[section]}`} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
      <ExternalLink className="size-4" aria-hidden="true" />
      {t.website.common.viewOnSite}
    </a>
  );
}

/**
 * One kind of website content: the list with its add and edit forms. Shown as a page of its own and in the window over the Website screen.
 * Anyone without the Website area gets the same "not found" as a made-up address.
 */
export async function SectionScreen({ section }: { section: WebsiteSection }) {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  if (!canAccess(user, "website")) notFound();
  const labels: WebsiteLabels = { website: t.website, services: t.services, auth: { errors: t.auth.errors } };
  const get = <T,>(path: string, fallback: T) => staffApiGet<T>(`/api/staff/admin/website/${path}`).then((data) => data ?? fallback);

  return (
    <>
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
    </>
  );
}
