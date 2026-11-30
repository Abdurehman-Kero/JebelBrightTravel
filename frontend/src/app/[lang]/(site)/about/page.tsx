import type { Metadata } from "next";
import { Headset, Moon, ShieldCheck, UserRound } from "lucide-react";
import { locales } from "@/i18n/config";
import { getPageDictionary } from "@/lib/page-dictionary";
import { MissionVision, QuoteBand, Story, WhatWeDo } from "@/components/about/AboutSections";
import { TeamSlides } from "@/components/about/TeamSlides";
import { OfficeSlides } from "@/components/home/OfficeSlides";
import { ContactSection } from "@/components/home/SocialProofAndHelp";
import { HowItWorks, WhyUs } from "@/components/home/TrustAndSteps";
import { heroPhotos, PageHero, TrustBar } from "@/components/service/PageHero";
import { AboutExtras } from "@/components/service/ServiceExtras";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { plain } from "@/components/ui/Accent";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getPageDictionary();
  return {
    title: t.nav.about,
    description: t.aboutPage.subtitle,
    alternates: {
      canonical: `/${locale}/about`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/about`])), "x-default": "/en/about" },
    },
  };
}

// About page (milestone M1 preview). Everything comes from the agency's own brochure (docs/plan/01-business.md):
// positioning, mission, vision, promises and the quote. The founding year, license number and team are left out
// until the owner provides them (docs/plan/06-roadmap.md, "What we need from the owner").
export default async function AboutPage() {
  const { locale, t } = await getPageDictionary(); // with the texts staff wrote (Website > Page texts) put in
  const a = t.aboutPage;
  const trust = [
    { Icon: ShieldCheck, text: t.umrah.trust.licensed },
    { Icon: Moon, text: t.umrah.trust.halal },
    { Icon: UserRound, text: t.umrah.trust.guide },
    { Icon: Headset, text: t.umrah.trust.support },
  ];
  return (
    <>
      <PageHero
        eyebrow={t.about.eyebrow}
        title={t.about.title}
        subtitle={a.subtitle}
        common={t.common}
        pageName={t.nav.about}
        locale={locale}
        primary={{ href: `/${locale}/request`, label: t.common.getPrice }}
        secondary={{ href: "#story", label: plain(a.storyTitle) }}
        slides={heroPhotos(["umrah", "hajj", "hotels", "visa"])}
      />
      <TrustBar items={trust} sampleLabel={t.common.sample} />
      <Story title={a.storyTitle} text={t.about.text} flagAlt={t.about.flagAlt} pilgrimAlt={t.hero.imageAlt} />
      <MissionVision t={a} />
      <WhyUs t={t.why} />
      <TeamSlides t={t.team} />
      <AboutExtras x={t.extras.about} />
      <HowItWorks t={t.how} />
      <WhatWeDo t={t} locale={locale} />
      <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} prefer={["team", "travelers"]} tone="surface" />
      <OfficeSlides t={t.office} />
      <QuoteBand quote={a.quote} by={a.quoteBy} />
      <ContactSection t={t.contact} common={t.common} />
    </>
  );
}
