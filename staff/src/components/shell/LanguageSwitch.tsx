import { Check, ChevronDown, Globe } from "lucide-react";
import { setLanguage } from "@/app/actions";
import { localeInfo, locales, type Locale } from "@/i18n/config";

type Props = { locale: Locale; label: string; chooseLabel: string; variant: "pill" | "list" };

/**
 * The language switch: a pill at the bottom of the sidebar (like the website's), or a plain list on the Menu page.
 * Each language is a button of one form that runs the `setLanguage` Server Action, so it works without client
 * JavaScript. Names are shown in their own script, in system fonts, so no web font is downloaded for them.
 */
export function LanguageSwitch({ locale, label, chooseLabel, variant }: Props) {
  const buttons = locales.map((code) => (
    <li key={code}>
      <button
        type="submit"
        name="lang"
        value={code}
        lang={code}
        aria-current={code === locale ? "true" : undefined}
        className="flex min-h-11 w-full items-center justify-between gap-6 rounded-xl px-3 text-start font-system text-[0.95rem] text-navy hover:bg-surface aria-[current]:font-semibold"
      >
        <span dir={localeInfo[code].dir}>{localeInfo[code].nativeName}</span>
        {code === locale && <Check className="size-4 text-sky-700" aria-hidden="true" />}
      </button>
    </li>
  ));

  if (variant === "list") {
    return (
      <form action={setLanguage} aria-label={label}>
        <ul className="grid grid-cols-1 gap-1 rounded-2xl bg-white p-2 shadow-card ring-1 ring-line">{buttons}</ul>
      </form>
    );
  }

  return (
    <details data-popover dir="ltr" className="relative">
      <summary
        aria-label={`${label}: ${localeInfo[locale].nativeName}`}
        className="flex h-11 w-fit items-center gap-2 rounded-full bg-white/10 ps-3.5 pe-3 text-white ring-1 ring-white/15 hover:bg-white/15"
      >
        <Globe className="size-4.5 text-sky" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-wide">{localeInfo[locale].code}</span>
        <ChevronDown className="size-4 opacity-80" aria-hidden="true" />
      </summary>
      <form action={setLanguage} className="absolute bottom-full left-0 z-40 mb-2 w-60 rounded-2xl border border-line bg-white p-2 text-navy shadow-pop">
        <p dir="auto" className="px-3 pb-1 pt-1.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {chooseLabel}
        </p>
        <ul className="grid grid-cols-1 gap-0.5">{buttons}</ul>
      </form>
    </details>
  );
}
