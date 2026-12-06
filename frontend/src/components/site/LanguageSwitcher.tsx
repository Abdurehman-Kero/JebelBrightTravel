"use client";

import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LOCALE_COOKIE, localeInfo, locales, type Locale } from "@/i18n/config";

type Props = {
  locale: Locale;
  labels: { language: string; chooseLanguage: string };
  variant: "pill" | "list";
};

function remember(next: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Language switch (decision Q6): a small pill fixed in the bottom-left corner of every page,
 * in the same place in every language. Choosing a language opens the same page in that language.
 * Language names use system fonts so the Ethiopic and Arabic webfonts are not downloaded on other pages.
 */
export function LanguageSwitcher({ locale, labels, variant }: Props) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/[^/]+/, "");
  const links = locales.map((code) => (
    <li key={code}>
      <a
        href={`/${code}${rest}`}
        hrefLang={code}
        lang={code}
        aria-current={code === locale ? "true" : undefined}
        onClick={() => remember(code)}
        className={
          variant === "pill"
            ? "flex min-h-11 items-center justify-between gap-6 rounded-xl px-3 font-system text-[0.95rem] text-navy hover:bg-surface aria-[current]:font-semibold"
            : "font-system text-sm text-ink-muted hover:text-navy aria-[current]:font-semibold aria-[current]:text-navy"
        }
      >
        <span dir={localeInfo[code].dir}>{localeInfo[code].nativeName}</span>
        {variant === "pill" && code === locale && <Check className="size-4 text-sky-700" aria-hidden="true" />}
      </a>
    </li>
  ));

  if (variant === "list") {
    return (
      <nav aria-label={labels.language}>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 md:justify-start">{links}</ul>
      </nav>
    );
  }

  return (
    <details
      data-popover
      dir="ltr"
      className="float-lift fixed bottom-[calc(var(--action-bar-h)+env(safe-area-inset-bottom)+0.75rem)] left-4 z-40 lg:bottom-6 lg:left-6"
    >
      <summary
        aria-label={`${labels.language}: ${localeInfo[locale].nativeName}`}
        className="flex h-11 items-center gap-2 rounded-full bg-navy-900 ps-4 pe-3.5 text-white shadow-pop ring-1 ring-white/15 hover:bg-navy-800"
      >
        <Globe className="size-4.5 text-sky" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-wide">{localeInfo[locale].code}</span>
        <ChevronDown className="size-4 opacity-80" aria-hidden="true" />
      </summary>
      <div className="absolute bottom-full left-0 mb-3 w-60 rounded-2xl border border-line bg-white p-2 shadow-pop">
        <p dir="auto" className="px-3 pb-1 pt-1.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted">{labels.chooseLanguage}</p>
        <ul className="grid gap-0.5">{links}</ul>
      </div>
    </details>
  );
}
