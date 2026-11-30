import { ChevronDown, type LucideIcon } from "lucide-react";
import { Accent } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";

const band = "py-14 sm:py-20";

/** Four short reasons, as icon cards. */
export function Highlights({ items, icons }: { items: { title: string; text: string }[]; icons: LucideIcon[] }) {
  return (
    <section className={`cv-auto ${band}`}>
      <div className="page-container">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={item.title} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line sm:p-6">
                <span className="grid size-12 place-items-center rounded-full bg-sky-50 text-sky-700">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-navy">{item.title}</h2>
                <p className="mt-1.5 text-ink-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** "How it works": three numbered steps. The anchor `#how` is the hero's second button. */
export function Steps({ title, items }: { title: string; items: { title: string; text: string }[] }) {
  return (
    <section id="how" aria-labelledby="how-title" className={`cv-auto bg-surface ${band}`}>
      <div className="page-container">
        <SectionHeading id="how-title" title={title} />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((step, i) => (
            <li key={step.title} className="relative rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-7">
              <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-navy text-lg font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl font-bold text-navy">{step.title}</h3>
              <p className="mt-2 text-ink-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Questions as an accordion (<details>): short page, no JavaScript. The first answer is open. */
export function FaqList({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  if (items.length === 0) return null; // every question of this page was hidden in the Staff Portal
  return (
    <section aria-labelledby="faq-title" className={`cv-auto ${band}`}>
      <div className="page-container">
        <h2 id="faq-title" className="text-3xl font-bold tracking-tight text-navy sm:text-[2.6rem]">
          <Accent text={title} className="text-sky-600" />
        </h2>
        <div className="mx-auto mt-8 grid max-w-3xl gap-3">
          {items.map((item, i) => (
            <details key={item.q} open={i === 0} className="group rounded-2xl bg-white shadow-card ring-1 ring-line open:ring-sky">
              <summary className="flex min-h-14 items-center justify-between gap-4 rounded-2xl px-5 py-3 font-bold text-navy">
                {item.q}
                <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-5 pb-5 text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
