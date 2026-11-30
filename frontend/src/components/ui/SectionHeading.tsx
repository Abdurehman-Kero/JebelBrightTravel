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
    <div className="flex flex-col items-center gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl text-center md:text-start">
        <p className={`flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-wider sm:text-sm md:justify-start ${dark ? "text-sky" : "text-sky-700"}`}>
          <span aria-hidden="true" className="h-1 w-10 rounded-full bg-sky" />
          {eyebrow}
        </p>
        <h2 id={id} className={`mt-2 text-[1.6rem] font-bold leading-tight tracking-tight sm:mt-3 sm:text-[2.6rem] ${dark ? "text-white" : "text-navy"}`}>
          <Accent text={title} className={dark ? "text-sky" : "text-sky-600"} />
        </h2>
        {subtitle && <p className={`mt-2 text-[0.95rem] sm:mt-3 sm:text-lg ${dark ? "text-on-navy" : "text-ink-muted"}`}>{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}
