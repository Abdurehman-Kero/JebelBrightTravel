import type { ReactNode } from "react";
import type { Tour } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { TourCard, TourFeature } from "./TourCard";
import { themeCounts } from "./tour-format";

type Props = { tours: Tour[]; t: Dictionary["tours"]; common: Dictionary["common"]; locale: Locale; international: ReactNode };

const choice = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-700";

/** One radio button drawn as a button. */
function Choice({ name, id, label, count, checked, className }: { name: string; id: string; label: string; count?: number; checked?: boolean; className: string }) {
  return (
    // `relative` keeps the visually hidden radio inside its button: loose, it would sit beyond a scrolling row and widen the page.
    <label className="relative flex shrink-0">
      <input type="radio" name={name} id={id} defaultChecked={checked} className="peer sr-only" />
      <span className={`${choice} ${className}`}>
        {label}
        {count !== undefined && <span className="text-xs font-medium opacity-70">{count}</span>}
      </span>
    </label>
  );
}

/**
 * Finding a journey: Domestic (the tour packages, filtered by type) or International. It is plain HTML and CSS: radio buttons,
 * and the rules for `.tour-explorer` in globals.css, so nothing waits for a script.
 */
export function TourExplorer({ tours, t, common, locale, international }: Props) {
  const groups = themeCounts(tours);
  const chip = "min-h-10 rounded-lg border border-line bg-white px-3.5 text-sm text-navy hover:border-navy/40 peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white";
  const tab = "min-h-11 flex-1 whitespace-nowrap rounded-lg px-3 text-sm text-navy peer-checked:bg-white peer-checked:shadow-card sm:px-6 sm:text-base";
  return (
    <section id="journeys" aria-labelledby="journeys-title" className="tour-explorer scroll-mt-20 pb-14 pt-6 sm:pb-20 sm:pt-10">
      <div className="page-container">
        <h2 id="journeys-title" className="sr-only">
          {t.listTitle}
        </h2>
        <fieldset data-switch className="flex w-full gap-1 rounded-xl bg-surface p-1 ring-1 ring-line sm:w-fit [&>label]:flex-1">
          <legend className="sr-only">{t.scopeLabel}</legend>
          <Choice name="tour-scope" id="scope-domestic" label={t.domestic} count={tours.length} checked className={`${tab} w-full`} />
          <Choice name="tour-scope" id="scope-international" label={t.international} className={`${tab} w-full`} />
        </fieldset>

        <div data-panel="domestic">
          {groups.length > 1 && (
            <fieldset data-switch className="scrollbar-none -mx-4 mt-4 flex min-w-0 gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <legend className="sr-only">{t.filterLabel}</legend>
              <Choice name="tour-theme" id="theme-all" label={t.all} count={tours.length} checked className={chip} />
              {groups.map(({ theme, count }) => (
                <Choice key={theme} name="tour-theme" id={`theme-${theme}`} label={t.themes[theme]} count={count} className={chip} />
              ))}
            </fieldset>
          )}
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {tours.map((tour, i) => (
              <li key={tour.id} data-theme={tour.theme ?? "none"} className={i === 0 ? "tour-feature min-w-0 sm:col-span-2" : "min-w-0"}>
                {i === 0 ? <TourFeature tour={tour} t={t} common={common} locale={locale} /> : <TourCard tour={tour} t={t} common={common} locale={locale} layout="list" />}
              </li>
            ))}
          </ul>
        </div>

        <div data-panel="international">{international}</div>
      </div>
    </section>
  );
}
