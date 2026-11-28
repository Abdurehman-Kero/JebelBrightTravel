import type { ReactNode } from "react";
import { Accent } from "./Accent";

type Props = {
  eyebrow?: string;
  /** May contain *accent* markers for the two-tone brand heading. */
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  /** Extra content aligned to the end on wide screens (for example a "See all" link). */
  aside?: ReactNode;
  id?: string;
};

// Brochure style: a short sky bar above a two-tone heading.
export function SectionHeading({ eyebrow, title, subtitle, tone = "light", aside, id }: Props) {
  const dark = tone === "dark";
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className={`flex items-center gap-3 text-sm font-semibold uppercase tracking-wider ${dark ? "text-sky" : "text-sky-700"}`}>
          <span aria-hidden="true" className="h-1 w-10 rounded-full bg-sky" />
          {eyebrow}
        </p>
        <h2 id={id} className={`mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-[2.6rem] ${dark ? "text-white" : "text-navy"}`}>
          <Accent text={title} className={dark ? "text-sky" : "text-sky-600"} />
        </h2>
        {subtitle && <p className={`mt-3 text-lg ${dark ? "text-on-navy" : "text-ink-muted"}`}>{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}
