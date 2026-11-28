"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

/**
 * The <header> element. It decides from the current address whether the header sits see-through over a hero
 * (only on the home page): that is the `data-over-hero` attribute globals.css looks for.
 *
 * It must not look for the hero in the page instead (for example with CSS :has): after a click from the home page
 * to another page, Next.js keeps the home page in the document, hidden, so a hero would still be "found" and the
 * header would stay see-through on the new page. The address is always the truth, and the first render on the
 * server already knows it, so there is no flash on load.
 */
export function HeaderShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const pathname = usePathname();
  const overHero = pathname === `/${locale}`;
  return (
    <header data-over-hero={overHero ? "" : undefined} className="site-header relative z-40">
      {children}
    </header>
  );
}
