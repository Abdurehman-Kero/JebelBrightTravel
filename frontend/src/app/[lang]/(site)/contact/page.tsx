import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getDictionary } from "@/i18n/dictionaries";
import { pickText } from "@/lib/content";
import { getContact } from "@/lib/contact";
import { ContactSection } from "@/components/home/SocialProofAndHelp";
import { heroPhotos, PageHero } from "@/components/service/PageHero";
import { ContactExtras } from "@/components/service/ServiceExtras";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return pageMetadata({ locale, path: "/contact", title: t.seo.contact.title, description: t.seo.contact.description });
}

// Contact page (milestone M1 preview): the same three contact cards as the home page, under the inner-page hero.
export default async function ContactPage() {
  const { locale, t } = await getDictionary();
  const { hours } = await getContact();
  return (
    <>
      <PageHero
        eyebrow={t.nav.contact}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
        common={t.common}
        pageName={t.nav.contact}
        locale={locale}
        primary={{ href: `/${locale}/request`, label: t.common.getPrice }}
        secondary={{ href: "#contact", label: t.contact.phone }}
        slides={heroPhotos(["umrah", "hajj", "hotels", "visa"])}
      />
      <ContactSection t={t.contact} common={t.common} page />
      <ContactExtras x={t.extras.contact} locale={locale} hours={pickText(hours, locale)} />
    </>
  );
}
