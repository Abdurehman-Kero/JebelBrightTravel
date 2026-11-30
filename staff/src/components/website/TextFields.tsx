"use client";

import { useState } from "react";
import { fieldClass } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { languageNames, textLanguages, type TextLanguage, type Texts, type WebsiteLabels } from "./types";

/**
 * One text in the six languages of the public website, with a tab per language. English is required and is shown wherever
 * another language is empty, so a text can go live with English alone and be translated later; the dots and the line under
 * the tabs say which languages are still empty.
 */
export function TextFields({
  id,
  label,
  value,
  onChange,
  labels,
  rows = 1,
  error,
}: {
  id: string;
  label: string;
  value: Texts;
  onChange: (next: Texts) => void;
  labels: WebsiteLabels;
  /** More than one row makes a text area (a quote, an address); one is a single line (a title). */
  rows?: number;
  error?: string;
}) {
  const c = labels.website.common;
  const [active, setActive] = useState<TextLanguage>("en");
  const filled = (language: TextLanguage) => (value[language as keyof Texts] ?? "").trim() !== "";
  const missing = textLanguages.filter((language) => language !== "en" && !filled(language));
  const set = (language: TextLanguage, text: string) => onChange({ ...value, [language]: text });
  const current = value[active as keyof Texts] ?? "";
  const dir = active === "ar" ? "rtl" : "ltr";

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-semibold text-navy">
        {label}
      </p>
      <div role="tablist" aria-labelledby={`${id}-label`} className="mt-1.5 flex flex-wrap gap-1">
        {textLanguages.map((language) => (
          <button
            key={language}
            type="button"
            role="tab"
            id={`${id}-tab-${language}`}
            aria-selected={active === language}
            aria-controls={`${id}-panel`}
            onClick={() => setActive(language)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ring-1 ring-inset transition-colors ${active === language ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:bg-surface"}`}
          >
            {languageNames[language]}
            <span aria-hidden="true" className={`size-1.5 rounded-full ${filled(language) ? "bg-success" : language === "en" ? "bg-danger" : "bg-line"} ${active === language && !filled(language) ? "bg-white/40" : ""}`} />
            {language === "en" && <span className="sr-only">{c.english}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} className="mt-1.5">
        {rows > 1 ? (
          <textarea id={id} rows={rows} dir={dir} value={current} onChange={(event) => set(active, event.target.value)} aria-invalid={error ? true : undefined} className={`${fieldClass} py-2.5 text-start`} />
        ) : (
          <input id={id} dir={dir} value={current} onChange={(event) => set(active, event.target.value)} aria-invalid={error ? true : undefined} className={`${fieldClass} h-12 text-start`} />
        )}
      </div>
      <p className="mt-1.5 text-sm text-ink-muted">{active === "en" ? c.english : c.otherLanguages}</p>
      {missing.length > 0 && filled("en") && <p className="text-sm text-ink-muted">{fmt(c.missing, { langs: missing.map((language) => languageNames[language]).join(", ") })}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
