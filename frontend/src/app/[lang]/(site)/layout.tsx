import { getDictionary } from "@/i18n/dictionaries";
import { getContact } from "@/lib/contact";
import { businessJsonLd, jsonLdText } from "@/lib/seo";
import { Footer } from "@/components/site/Footer";
import { ChatIcons, PlanDock } from "@/components/site/FloatingActions";
import { InstallApp } from "@/components/site/InstallApp";
import { Header } from "@/components/site/Header";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { PopoverBehavior } from "@/components/site/PopoverBehavior";

// Public pages: header, footer, the phone action bar, the chat button and the language pill.
// Only two tiny client parts here: the language pill (needs the current path) and the menu closer.
export default async function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, t } = await getDictionary();
  const contact = await getContact();
  return (
    <>
      {/* The agency for search engines (name, address, phones, social pages): read from the contact details saved in the Staff Portal. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(businessJsonLd(contact, locale, t.meta.description)) }} />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        {t.common.skipToContent}
      </a>
      <Header t={t} locale={locale} />
      <main id="content">{children}</main>
      <Footer t={t} locale={locale} />
      <PlanDock t={t.common} requestHref={`/${locale}/request`} />
      <ChatIcons t={t.common} />
      <InstallApp label={t.common.installApp} tip={t.common.installTip} close={t.common.close} />
      <LanguageSwitcher locale={locale} variant="pill" labels={{ language: t.common.language, chooseLanguage: t.common.chooseLanguage }} />
      <PopoverBehavior />
    </>
  );
}
