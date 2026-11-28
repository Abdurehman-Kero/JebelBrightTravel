import { Check, type LucideIcon } from "lucide-react";
import { plain } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";

// Building blocks for the extra sections of the service pages: icon cards, a vertical timeline and a checklist.
// Server components, no JavaScript. Every block takes the same { title, subtitle, items } shape from the dictionaries.

export type CardsT = { title: string; subtitle: string; items: { title: string; text: string }[] };
export type ChecklistT = { title: string; subtitle: string; items: string[] };

const band = "py-14 sm:py-20";
const tones = { white: "", surface: "bg-surface" } as const;

type Common = { id: string; tone?: keyof typeof tones };

/** Cards in a grid: with icons (one per card) or, without icons, numbered. */
export function CardsBlock({ id, t, icons, columns = 3, tone = "white" }: Common & { t: CardsT; icons?: LucideIcon[]; columns?: 2 | 3 | 4 }) {
  const grid = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`cv-auto scroll-mt-24 ${tones[tone]} ${band}`}>
      <div className="page-container">
        <SectionHeading id={`${id}-title`} title={t.title} subtitle={t.subtitle} />
        <ul className={`mt-10 grid gap-4 ${grid}`}>
          {t.items.map((item, i) => {
            const Icon = icons?.[i % icons.length];
            return (
              <li key={item.title} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line sm:p-6">
                {Icon ? (
                  <span className="grid size-12 place-items-center rounded-full bg-sky-50 text-sky-700">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                ) : (
                  <span aria-hidden="true" className="grid size-11 place-items-center rounded-xl bg-navy font-bold text-white">
                    {i + 1}
                  </span>
                )}
                <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-1.5 text-ink-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** A vertical timeline: numbered nodes joined by a line (rituals, a journey). The line is drawn by CSS, so it mirrors in Arabic. */
export function TimelineBlock({ id, t, tone = "surface" }: Common & { t: CardsT }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`cv-auto scroll-mt-24 ${tones[tone]} ${band}`}>
      <div className="page-container">
        <SectionHeading id={`${id}-title`} title={t.title} subtitle={t.subtitle} />
        <ol className="mx-auto mt-10 grid max-w-3xl gap-0">
          {t.items.map((item, i) => (
            <li key={item.title} className="relative ps-16 pb-8 last:pb-0">
              {i < t.items.length - 1 && <span aria-hidden="true" className="absolute start-[1.4rem] top-12 bottom-0 w-0.5 bg-sky/40" />}
              <span aria-hidden="true" className="absolute start-0 top-0 grid size-12 place-items-center rounded-full bg-navy text-lg font-bold text-white ring-4 ring-white">
                {i + 1}
              </span>
              <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
                <h3 className="text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-1 text-ink-muted">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A checklist in a card, two columns on wide screens. */
export function ChecklistBlock({ id, t, tone = "white" }: Common & { t: ChecklistT }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`cv-auto scroll-mt-24 ${tones[tone]} ${band}`}>
      <div className="page-container">
        <SectionHeading id={`${id}-title`} title={t.title} subtitle={t.subtitle} />
        <ul className="mt-10 grid gap-x-8 gap-y-3 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:grid-cols-2 sm:p-8">
          {t.items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-navy">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                <Check className="size-4" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "On this page": chips that jump to the sections below the hero. */
export function AnchorBar({ label, items }: { label: string; items: { id: string; title: string }[] }) {
  return (
    <nav aria-label={label} className="page-container pt-10 sm:pt-12">
      <p className="caps mb-3 text-xs font-semibold text-sky-700">{label}</p>
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-navy shadow-card ring-1 ring-line transition-colors hover:ring-sky"
            >
              {plain(item.title)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
