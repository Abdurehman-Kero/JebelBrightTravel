import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { agency } from "@/content/agency";
import { localeInfo, locales } from "@/i18n/config";
import "./globals.css";

// URLs outside any language (for example /xyz) land here. No layout runs, so this page is self-contained.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = { title: `Page not found | ${agency.name}` };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="grid min-h-dvh place-items-center bg-white px-4 font-sans text-ink antialiased">
        <main className="max-w-md text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">404</p>
          <h1 className="mt-2 text-3xl font-bold text-navy">Page not found</h1>
          <p className="mt-3 text-ink-muted">Choose your language to continue.</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {locales.map((l) => (
              <li key={l}>
                <a href={`/${l}`} lang={l} className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 font-system font-semibold text-navy hover:bg-surface">
                  {localeInfo[l].nativeName}
                </a>
              </li>
            ))}
          </ul>
          <a href={`tel:${agency.mainPhone.tel}`} className="mt-6 inline-block font-semibold text-sky-700" dir="ltr">
            {agency.mainPhone.display}
          </a>
        </main>
      </body>
    </html>
  );
}
