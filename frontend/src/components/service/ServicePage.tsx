import type { Metadata } from "next";
import { BadgeCheck, Bell, BedDouble, CarFront, ClipboardList, Clock, Compass, FileCheck, Globe, Headset, MapPin, Moon, ShieldCheck, Stamp, UserRound, type LucideIcon } from "lucide-react";
import type { HeroSlideId } from "@/content/hero-slides";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFaq, type FaqTopic } from "@/lib/content";
import { faqItems } from "@/lib/faq";
import { plain } from "@/components/ui/Accent";
import { ClosingStrip, DocumentsAndPrice } from "@/components/umrah/UmrahSections";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { heroPhotos, PageHero, TrustBar } from "./PageHero";
import { FaqList, Highlights, Steps } from "./ServiceSections";
import { AnchorBar, FlightsExtras, flightsAnchors, HajjExtras, hajjAnchors, HotelsExtras, hotelsAnchors, VisasExtras, visasAnchors } from "./ServiceExtras";

export type ServiceId = "hajj" | "flights" | "visas" | "hotels";

type Config = {
  /** Menu name key in the dictionary (also the breadcrumb label). */
  nav: "hajj" | "flights" | "visas" | "hotelsTransport";
  /** What the request page should preselect. */
  requestService: string;
  slides: readonly [HeroSlideId, HeroSlideId, HeroSlideId, HeroSlideId];
  icons: LucideIcon[];
};

// One layout for every service page (docs/plan/03-website.md, "Service page template"): only the words, the
// photos and the icons differ.
const config: Record<ServiceId, Config> = {
  hajj: { nav: "hajj", requestService: "hajj", slides: ["hajj", "umrah", "visa", "hotels"], icons: [ClipboardList, Compass, UserRound, Moon] },
  flights: { nav: "flights", requestService: "flights", slides: ["flights", "visa", "hajj", "umrah"], icons: [Globe, MapPin, Clock, Headset] },
  hotels: { nav: "hotelsTransport", requestService: "hotels", slides: ["hotels", "hajj", "umrah", "visa"], icons: [BedDouble, MapPin, Clock, CarFront] },
  visas: { nav: "visas", requestService: "visas", slides: ["visa", "flights", "umrah", "hotels"], icons: [Stamp, Globe, FileCheck, Bell] },
};

/** The topic of the Staff Portal's questions and answers that each of these pages shows. */
const faqTopic: Record<ServiceId, FaqTopic> = { hajj: "hajj", flights: "flight", visas: "visa", hotels: "hotel" };

export async function serviceMetadata(id: ServiceId): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  const page = t.servicePages[id];
  return {
    title: plain(page.title),
    description: page.subtitle,
    alternates: {
      canonical: `/${locale}/${id}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/${id}`])), "x-default": `/en/${id}` },
    },
  };
}

/** A service page: hero, trust strip, four reasons, how it works, documents and price, FAQ, contact strip. */
export async function ServicePage({ id }: { id: ServiceId }) {
  const { locale, t } = await getDictionary();
  const c = config[id];
  const page = t.servicePages[id];
  const shared = t.servicePage;
  const requestHref = `/${locale}/request?service=${c.requestService}`;

  // The extra sections of this tab (see ServiceExtras.tsx), their "On this page" chips and their extra questions.
  const x = t.extras;
  const extras = {
    hajj: { anchors: hajjAnchors(x.hajj), node: <HajjExtras x={x.hajj} />, faq: x.hajj.faq },
    flights: { anchors: flightsAnchors(x.flights), node: <FlightsExtras x={x.flights} />, faq: x.flights.faq },
    visas: { anchors: visasAnchors(x.visas), node: <VisasExtras x={x.visas} />, faq: x.visas.faq },
    hotels: { anchors: hotelsAnchors(x.hotels), node: <HotelsExtras x={x.hotels} />, faq: x.hotels.faq },
  }[id];

  // Hajj travels in guided, halal groups like Umrah; flights and visas have their own reasons to trust us.
  const trust =
    id === "hajj"
      ? [
          { Icon: ShieldCheck, text: t.umrah.trust.licensed },
          { Icon: Moon, text: t.umrah.trust.halal },
          { Icon: UserRound, text: t.umrah.trust.guide },
          { Icon: Headset, text: t.umrah.trust.support },
        ]
      : [
          { Icon: ShieldCheck, text: t.umrah.trust.licensed },
          { Icon: Clock, text: t.how.steps.call.title },
          { Icon: BadgeCheck, text: t.request.n3 },
          { Icon: Headset, text: t.umrah.trust.support },
        ];

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        subtitle={page.subtitle}
        common={t.common}
        pageName={t.nav[c.nav]}
        locale={locale}
        primary={{ href: requestHref, label: page.cta }}
        secondary={{ href: "#how", label: shared.how }}
        slides={heroPhotos(c.slides)}
      />
      <TrustBar items={trust} sampleLabel={t.common.sample} />
      <AnchorBar label={x.onThisPage} items={extras.anchors} />
      <Highlights items={page.highlights} icons={c.icons} />
      <Steps title={shared.stepsTitle} items={page.steps} />
      {extras.node}
      <DocumentsAndPrice docs={{ title: shared.docsTitle, subtitle: shared.docsSubtitle, items: page.docs }} price={shared.price} />
      <FaqList title={shared.faqTitle} items={faqItems(await getFaq(), [faqTopic[id]], locale, [...page.faq, ...extras.faq])} />
      {(id === "hajj" || id === "hotels") && <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} prefer={id === "hajj" ? ["hajj", "umrah"] : ["hotels", "umrah"]} tone="surface" />}
      <ClosingStrip t={t.umrah.cta} common={t.common} requestHref={requestHref} />
    </>
  );
}
