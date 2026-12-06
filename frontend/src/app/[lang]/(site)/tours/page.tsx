import type { Metadata } from "next";
import harar from "@/assets/tours/harar.jpg";
import { getDictionary } from "@/i18n/dictionaries";
import { getFaq, getTours } from "@/lib/content";
import { faqItems } from "@/lib/faq";
import { pageMetadata } from "@/lib/seo";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { ToursExtras } from "@/components/service/ServiceExtras";
import { FaqList } from "@/components/service/ServiceSections";
import { InternationalTrips } from "@/components/tours/InternationalTrips";
import { TourExplorer } from "@/components/tours/TourExplorer";
import { TourIntro } from "@/components/tours/TourIntro";
import { HalalWay, OtherPlaces } from "@/components/tours/TourSections";
import { ClosingStrip } from "@/components/umrah/UmrahSections";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return pageMetadata({ locale, path: "/tours", title: t.seo.tours.title, description: t.seo.tours.description });
}

// Journeys: a short introduction, then straight to the tour packages (Domestic, filtered by type) or the services abroad
// (International). The packages, their photos and the other places are kept in the Staff Portal (Website > Tours); each package
// has its own page. Static: choosing and filtering need no script.
export default async function ToursPage() {
  const { locale, t } = await getDictionary();
  const faq = faqItems(await getFaq(), ["tour"], locale, t.extras.tours.faq);
  const { tours, places } = await getTours();
  const request = `/${locale}/request?service=tours`;
  return (
    <>
      <TourIntro tours={tours} t={t.tours} common={t.common} pageName={t.nav.tours} locale={locale} />
      <TourExplorer tours={tours} t={t.tours} common={t.common} locale={locale} international={<InternationalTrips t={t} locale={locale} />} />
      <div className="page-container cv-auto pb-14 sm:pb-20">
        <OtherPlaces places={places} t={t.tours} title={t.tours.custom.title} text={t.tours.custom.text} action={{ href: request, label: t.tours.custom.cta }} />
      </div>
      <HalalWay t={t.tours.halal} />
      <ToursExtras x={t.extras.tours} />
      <FaqList title={t.servicePage.faqTitle} items={faq} />
      <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} prefer={["tours"]} tone="surface" />
      <ClosingStrip t={t.umrah.cta} common={t.common} requestHref={request} image={harar} />
    </>
  );
}
