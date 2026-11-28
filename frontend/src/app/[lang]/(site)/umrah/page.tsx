import type { Metadata } from "next";
import { agency } from "@/content/agency";
import { sampleDepartures } from "@/content/home-sample";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, formatDate, formatEthiopianDate, formatHijriMonth } from "@/i18n/format";
import { plain } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Headset, Moon, ShieldCheck, UserRound } from "lucide-react";
import { heroPhotos, PageHero, TrustBar } from "@/components/service/PageHero";
import { UmrahPlanner, type DepartureView } from "@/components/umrah/UmrahPlanner";
import { ClosingStrip, DocumentsAndPrice, Hotels, Included, Itinerary } from "@/components/umrah/UmrahSections";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { AnchorBar, UmrahExtras, umrahAnchors } from "@/components/service/ServiceExtras";
import { FaqList } from "@/components/service/ServiceSections";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: plain(t.umrah.title),
    description: t.umrah.subtitle,
    alternates: {
      canonical: `/${locale}/umrah`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/umrah`])), "x-default": "/en/umrah" },
    },
  };
}

// Umrah page (milestone M1 preview): the agency's main service. Static; the planner is the only client part.
// No prices (decision D1): every path ends in "Get the price".
export default async function UmrahPage() {
  const { locale, t } = await getDictionary();
  const u = t.umrah;
  const dt = t.departures;

  const departures: DepartureView[] = sampleDepartures.map((d) => ({
    id: d.id,
    level: dt.levels[d.level],
    date: formatDate(d.date, locale),
    hijri: formatHijriMonth(d.date, locale),
    ethiopian: formatEthiopianDate(d.date, locale),
    days: fmt(t.common.days, { n: d.days }),
    hotel: fmt(dt.hotelDistance, { n: d.hotelDistanceM }),
    seatsLeft: d.seatsLeft,
    seats: d.seatsLeft < 5 ? fmt(dt.fewSeats, { n: d.seatsLeft }) : fmt(dt.seatsLeft, { n: d.seatsLeft }),
  }));
  const requestHref = `/${locale}/request`;


  const open = departures.find((d) => d.seatsLeft > 0);
  const trust = [
    { Icon: ShieldCheck, text: u.trust.licensed },
    { Icon: Moon, text: u.trust.halal },
    { Icon: UserRound, text: u.trust.guide },
    { Icon: Headset, text: u.trust.support },
  ];

  return (
    <>
      <PageHero
        eyebrow={u.eyebrow}
        title={u.title}
        subtitle={u.subtitle}
        common={t.common}
        pageName={t.nav.umrah}
        locale={locale}
        primary={{ href: `${requestHref}?service=umrah`, label: t.common.getPrice }}
        secondary={{ href: "#plan", label: u.plan.step1 }}
        slides={heroPhotos(["umrah", "hotels", "visa", "hajj"])}
      />
      <TrustBar
        items={trust}
        sampleLabel={t.common.sample}
        next={open ? { level: open.level, date: open.date, seats: open.seats, departsLabel: dt.departs } : null}
      />

      <AnchorBar label={t.extras.onThisPage} items={umrahAnchors(t.extras.umrah)} />

      <section id="plan" aria-labelledby="plan-title" className="cv-auto py-14 sm:py-20">
        <div className="page-container">
          <SectionHeading id="plan-title" title={u.plan.title} subtitle={u.plan.subtitle} />
          <p className="mt-3 text-sm text-ink-muted">{u.sampleNote}</p>
          <div className="mt-10">
            <UmrahPlanner t={u.plan} departures={departures} requestHref={requestHref} tel={agency.mainPhone.tel} telLabel={agency.mainPhone.display} />
          </div>
        </div>
      </section>

      <Included t={u.included} />
      <Itinerary t={u.itinerary} />
      <Hotels t={u.hotels} />
      <UmrahExtras x={t.extras.umrah} />
      <DocumentsAndPrice docs={u.documents} price={u.price} />
      <FaqList title={u.faqTitle} items={[...Object.values(t.faq.items), ...t.extras.umrah.faq]} />
      <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} prefer={["umrah", "travelers"]} tone="surface" />
      <ClosingStrip t={u.cta} common={t.common} requestHref={requestHref} />
    </>
  );
}
