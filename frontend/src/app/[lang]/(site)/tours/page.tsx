import type { Metadata } from "next";
import { Headset, Moon, ShieldCheck, UserRound } from "lucide-react";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Tours } from "@/components/home/Tours";
import { PageHero, TrustBar } from "@/components/service/PageHero";
import { sampleTours } from "@/content/home-sample";
import { plain } from "@/components/ui/Accent";
import { ClosingStrip } from "@/components/umrah/UmrahSections";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { AnchorBar, ToursExtras, toursAnchors } from "@/components/service/ServiceExtras";
import { FaqList } from "@/components/service/ServiceSections";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: plain(t.tours.title),
    description: t.tours.subtitle,
    alternates: {
      canonical: `/${locale}/tours`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/tours`])), "x-default": "/en/tours" },
    },
  };
}

// All destinations (milestone M1 preview): the "view all" page behind the home section. Three trips have a photo card,
// the other places show as pills; each place gets its own detail page when the owner sends the details.
export default async function ToursPage() {
  const { locale, t } = await getDictionary();
  const trust = [
    { Icon: ShieldCheck, text: t.umrah.trust.licensed },
    { Icon: Moon, text: t.umrah.trust.halal },
    { Icon: UserRound, text: t.umrah.trust.guide },
    { Icon: Headset, text: t.umrah.trust.support },
  ];
  return (
    <>
      <PageHero
        eyebrow={t.tours.eyebrow}
        title={t.tours.title}
        subtitle={t.tours.subtitle}
        common={t.common}
        pageName={t.nav.tours}
        locale={locale}
        primary={{ href: `/${locale}/request?service=tours`, label: t.tours.cta }}
        secondary={{ href: "#places", label: t.tours.more }}
        // Ethiopian photos for an Ethiopian page (the same three as the trip cards).
        slides={sampleTours.map((tour) => ({ id: tour.id, image: tour.image, position: tour.position }))}
      />
      <TrustBar items={trust} sampleLabel={t.common.sample} />
      <AnchorBar label={t.extras.onThisPage} items={toursAnchors(t.extras.tours)} />
      <Tours t={t.tours} common={t.common} locale={locale} page />
      <ToursExtras x={t.extras.tours} />
      <FaqList title={t.servicePage.faqTitle} items={t.extras.tours.faq} />
      <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} prefer={["tours"]} tone="surface" />
      <ClosingStrip t={t.umrah.cta} common={t.common} requestHref={`/${locale}/request?service=tours`} />
    </>
  );
}
