import { ChevronDown } from "lucide-react";

/** One section of the FAQ page: its anchor, its heading and its questions. */
export type FaqGroup = { id: string; title: string; items: { q: string; a: string }[] };

/**
 * All questions, grouped by topic: a row of chips that jump to each topic, then one section per topic with the
 * questions as an accordion (<details>, no JavaScript). Topics alternate white and light grey; the first answer of
 * the first topic is open so the page never starts as a wall of closed boxes.
 */
export function FaqTopics({ label, topics }: { label: string; topics: FaqGroup[] }) {
  if (topics.length === 0) return null;
  return (
    <>
      <section id="topics" className="cv-auto pt-14 sm:pt-20">
        <nav aria-label={label} className="page-container">
          <ul className="flex flex-wrap gap-2.5">
            {topics.map((topic) => (
              <li key={topic.id}>
                <a
                  href={`#topic-${topic.id}`}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-navy shadow-card ring-1 ring-line transition-colors hover:ring-sky"
                >
                  {topic.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {topics.map((topic, ti) => (
        <section
          key={topic.id}
          id={`topic-${topic.id}`}
          aria-labelledby={`faq-${topic.id}`}
          className={`cv-auto py-14 sm:py-20 ${ti % 2 === 0 ? "" : "bg-surface"}`}
        >
          <div className="page-container grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
            <h2 id={`faq-${topic.id}`} className="text-2xl font-bold text-navy sm:text-3xl lg:sticky lg:top-28 lg:self-start">
              {topic.title}
            </h2>
            <div className="grid gap-3">
              {topic.items.map((item, i) => (
                <details key={item.q} open={ti === 0 && i === 0} className="group rounded-2xl bg-white shadow-card ring-1 ring-line open:ring-sky">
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
      ))}
    </>
  );
}
