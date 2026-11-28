import type { Metadata } from "next";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { FaqTopics, type FaqTopic } from "@/components/faq/FaqTopics";
import { heroPhotos, PageHero } from "@/components/service/PageHero";
import { plain } from "@/components/ui/Accent";
import { ClosingStrip } from "@/components/umrah/UmrahSections";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: plain(t.faq.title),
    description: t.faqPage.subtitle,
    alternates: {
      canonical: `/${locale}/faq`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/faq`])), "x-default": "/en/faq" },
    },
  };
}

// FAQ page (milestone M1 preview): every question the site answers, by topic: the same lists the pages show,
// so each answer stays in step with the page it also appears on.
export default async function FaqPage() {
  const { locale, t } = await getDictionary();
  const topics: FaqTopic[] = [
    { id: "general", title: t.faqPage.general, items: [...Object.values(t.faq.items), ...t.extras.umrah.faq] },
    { id: "hajj", title: t.nav.hajj, items: [...t.servicePages.hajj.faq, ...t.extras.hajj.faq] },
    { id: "flights", title: t.nav.flights, items: [...t.servicePages.flights.faq, ...t.extras.flights.faq] },
    { id: "visas", title: t.nav.visas, items: [...t.servicePages.visas.faq, ...t.extras.visas.faq] },
    { id: "hotels", title: t.nav.hotelsTransport, items: [...t.servicePages.hotels.faq, ...t.extras.hotels.faq] },
    { id: "tours", title: t.nav.tours, items: t.extras.tours.faq },
  ];

  // The same questions for search engines (schema.org FAQPage); only what is visible on the page.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topics.flatMap((topic) => topic.items).map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        eyebrow={t.faqPage.eyebrow}
        title={t.faq.title}
        subtitle={t.faqPage.subtitle}
        common={t.common}
        pageName={t.footer.faq}
        locale={locale}
        primary={{ href: `/${locale}/contact`, label: t.nav.contact }}
        secondary={{ href: "#topics", label: t.faqPage.browse }}
        slides={heroPhotos(["umrah", "hajj", "flights", "visa"])}
      />
      <FaqTopics label={t.faqPage.topics} topics={topics} />
      <ClosingStrip t={t.umrah.cta} common={t.common} requestHref={`/${locale}/request`} />
    </>
  );
}
