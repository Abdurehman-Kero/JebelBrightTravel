import type { Metadata, Viewport } from "next";
import { Noto_Kufi_Arabic, Noto_Sans_Ethiopic, Poppins } from "next/font/google";
import { agency } from "@/content/agency";
import { localeInfo, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { shareCard } from "@/lib/seo";
import "../globals.css";

// Poppins matches the logo lettering. Ethiopic (Amharic, Tigrinya) and Arabic fonts are not preloaded:
// browsers fetch them only on pages that contain those scripts.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap", preload: false });
const arabic = Noto_Kufi_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    metadataBase: new URL(agency.url),
    title: { default: t.meta.title, template: `%s | ${agency.name}` },
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/en" },
    },
    openGraph: { type: "website", siteName: agency.name, locale: localeInfo[locale].og, title: t.meta.title, description: t.meta.description, url: `/${locale}`, images: [shareCard] },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [shareCard] },
    // Large previews and full snippets are allowed in search results.
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    // Proof of ownership for Google Search Console and Bing Webmaster Tools: the codes they give (see docs/seo.md), set as environment variables.
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
    },
  };
}

export const viewport: Viewport = { themeColor: "#1f2f63" };

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      dir={localeInfo[locale].dir}
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${ethiopic.variable} ${arabic.variable}`}
    >
      {/* No font-sans class here: the font comes from globals.css, so the per-script rules (body:lang) can apply. */}
      <body className="bg-white text-ink antialiased">{children}</body>
    </html>
  );
}
