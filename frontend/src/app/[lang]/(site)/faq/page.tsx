import type { Metadata } from "next";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFaq, type FaqTopic } from "@/lib/content";
import { faqItems, type FaqItem } from "@/lib/faq";
import { FaqTopics, type FaqGroup } from "@/components/faq/FaqTopics";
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

// FAQ page: every question the site answers, by topic. The questions are written in the Staff Portal (Website > Questions and
// answers), so each answer stays in step with the page of its service, which shows the same list. Only if the API cannot be
// reached are the questions built into the dictionaries shown instead. A topic with no published question is left out.
export default async function FaqPage() {
  const { locale, t } = await getDictionary();
  const faq = await getFaq();
  const group = (id: string, title: string, topics: FaqTopic[], builtIn: FaqItem[]): FaqGroup => ({ id, title, items: faqItems(faq, topics, locale, builtIn) });
  const topics = [
    // Umrah is the main service, so its questions sit with the general ones.
    group("general", t.faqPage.general, ["general", "umrah"], [...Object.values(t.faq.items), ...t.extras.umrah.faq]),
    group("hajj", t.nav.hajj, ["hajj"], [...t.servicePages.hajj.faq, ...t.extras.hajj.faq]),
    group("flights", t.nav.flights, ["flight"], [...t.servicePages.flights.faq, ...t.extras.flights.faq]),
    group("visas", t.nav.visas, ["visa"], [...t.servicePages.visas.faq, ...t.extras.visas.faq]),
    group("hotels", t.nav.hotelsTransport, ["hotel"], [...t.servicePages.hotels.faq, ...t.extras.hotels.faq]),
    group("tours", t.nav.tours, ["tour"], t.extras.tours.faq),
  ].filter((topic) => topic.items.length > 0);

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
