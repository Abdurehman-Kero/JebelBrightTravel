"use client";

import { ArrowUpDown, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { fmt } from "@/i18n/format";
import type { Category } from "../GalleryExplorer";
import { activeFilterCount, noFilter, type LensFilter, type SortMode } from "./lens-filter";
import type { LensLabels } from "./LensHud";

type Props = {
  labels: LensLabels;
  count: number;
  categories: Category[];
  filter: LensFilter;
  onChange: (filter: LensFilter) => void;
};

const control = "h-11 rounded-xl border border-line bg-white text-navy shadow-card focus-visible:outline-2 focus-visible:outline-sky-700";

/** Above the canvas: the title with the photo count, search, the albums filter with its count badge, sort, and the chips of what is filtered. */
export function LensToolbar({ labels, count, categories, filter, onChange }: Props) {
  const active = activeFilterCount(filter);
  const toggleCategory = (id: string) =>
    onChange({ ...filter, categories: filter.categories.includes(id) ? filter.categories.filter((c) => c !== id) : [...filter.categories, id] });
  const chip = "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white py-1 ps-3 pe-1.5 text-sm font-semibold text-navy shadow-card ring-1 ring-line hover:ring-sky";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="lens-title" className="me-auto flex items-baseline gap-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          {labels.heading}
          <span dir="ltr" className="rounded-full bg-sky-50 px-3 py-0.5 text-base font-bold text-sky-700 ring-1 ring-sky-100">
            {count}
          </span>
        </h2>

        <label className="relative order-last w-full sm:order-none sm:w-72">
          <span className="sr-only">{labels.searchLabel}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={filter.query}
            onChange={(event) => onChange({ ...filter, query: event.target.value })}
            placeholder={labels.searchPlaceholder}
            className={`${control} w-full ps-10 pe-3 placeholder:text-ink-muted`}
          />
        </label>

        <details data-popover className="relative">
          <summary className={`${control} flex cursor-pointer list-none items-center gap-2 px-3.5 font-semibold [&::-webkit-details-marker]:hidden`}>
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            {active > 0 ? fmt(labels.filterCount, { n: active }) : labels.filterButton}
            <ChevronDown className="size-4 text-ink-muted" aria-hidden="true" />
          </summary>
          <div className="absolute end-0 top-full z-30 mt-2 w-64 rounded-2xl border border-line bg-white p-3 text-navy shadow-pop">
            <p className="px-1 pb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">{labels.albums}</p>
            <ul className="grid gap-0.5">
              {categories.map((category) => (
                <li key={category.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-surface">
                    <input type="checkbox" checked={filter.categories.includes(category.id)} onChange={() => toggleCategory(category.id)} className="size-5 accent-[var(--color-navy)]" />
                    <span className="flex-1 font-medium">{category.label}</span>
                    <span dir="ltr" className="text-sm text-ink-muted">
                      {category.count}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-t border-line px-2 pt-1 hover:bg-surface">
              <input type="checkbox" checked={filter.featuredOnly} onChange={(event) => onChange({ ...filter, featuredOnly: event.target.checked })} className="size-5 accent-[var(--color-navy)]" />
              <span className="font-medium">{labels.featuredOnly}</span>
            </label>
          </div>
        </details>

        <label className="relative">
          <span className="sr-only">{labels.sort}</span>
          <ArrowUpDown className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <select value={filter.sort} onChange={(event) => onChange({ ...filter, sort: event.target.value as SortMode, seed: filter.seed + (event.target.value === "random" ? 1 : 0) })} className={`${control} appearance-none ps-9 pe-4 font-semibold`}>
            <option value="default">{labels.sortDefault}</option>
            <option value="featured">{labels.sortFeatured}</option>
            <option value="random">{labels.sortRandom}</option>
          </select>
        </label>
      </div>

      {(active > 0 || filter.query) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {filter.featuredOnly && (
            <button type="button" onClick={() => onChange({ ...filter, featuredOnly: false })} className={chip}>
              {labels.featuredOnly}
              <X className="size-4 rounded-full bg-surface p-0.5" aria-hidden="true" />
            </button>
          )}
          {filter.categories.map((id) => (
            <button key={id} type="button" onClick={() => toggleCategory(id)} className={chip}>
              {categories.find((c) => c.id === id)?.label ?? id}
              <X className="size-4 rounded-full bg-surface p-0.5" aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => onChange({ ...noFilter, sort: filter.sort, seed: filter.seed })} className="min-h-9 rounded-full px-3 text-sm font-semibold text-sky-700 hover:underline">
            {labels.clear}
          </button>
        </div>
      )}
    </div>
  );
}
