import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Noto_Kufi_Arabic, Noto_Sans_Ethiopic, Poppins } from "next/font/google";
import { localeInfo } from "@/i18n/config";
import { getDictionary } from "@/i18n/get";
import "./globals.css";

// The same fonts as the website. The Ethiopic and Arabic fonts are not preloaded: browsers fetch them only for text in
// those scripts.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-poppins", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap", preload: false });
const arabic = Noto_Kufi_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return {
    // Where the link-preview picture (opengraph-image.jpg) is served from: the portal's own address. Vercel provides it, and a developer's machine uses its own.
    metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100"),
    title: { default: `${t.meta.title} | Jebel Bright`, template: `%s | ${t.meta.title}` },
    description: t.meta.description,
    // Internal app: never in search results (also sent as a header, see next.config.ts).
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#101a3a" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale } = await getDictionary();
  return (
    <html lang={locale} dir={localeInfo[locale].dir} className={`${poppins.variable} ${ethiopic.variable} ${arabic.variable}`}>
      {/* No font-sans class on the body: the font comes from globals.css so the per-script rules (body:lang) can apply. */}
      <body className="bg-surface text-ink antialiased">{children}</body>
    </html>
  );
}
