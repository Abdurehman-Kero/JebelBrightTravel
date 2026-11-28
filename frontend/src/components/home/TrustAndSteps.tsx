import { Handshake, Headset, Moon, ShieldCheck, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";

const reasons: { key: keyof Dictionary["why"]["items"]; Icon: LucideIcon }[] = [
  { key: "licensed", Icon: ShieldCheck },
  { key: "support", Icon: Headset },
  { key: "halal", Icon: Moon },
  { key: "personal", Icon: Handshake },
];

/** The agency's promises from its own brochure ("Trust" list). */
export function WhyUs({ t }: { t: Dictionary["why"] }) {
  return (
    <section aria-labelledby="why-title" className="cv-auto py-14 sm:py-20">
      <div className="page-container">
        <SectionHeading id="why-title" title={t.title} />
        <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
          {reasons.map(({ key, Icon }) => (
            <li key={key} className="flex gap-4 sm:block">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy text-sky">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-navy sm:mt-4">{t.items[key].title}</h3>
                <p className="mt-1.5 text-ink-muted">{t.items[key].text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const steps: (keyof Dictionary["how"]["steps"])[] = ["choose", "call", "pay", "prepare"];

/** Explains the request flow (no prices online: we call you with the price). */
export function HowItWorks({ t }: { t: Dictionary["how"] }) {
  return (
    <section id="how" aria-labelledby="how-title" className="cv-auto bg-surface py-14 sm:py-20">
      <div className="page-container">
        <SectionHeading id="how-title" title={t.title} subtitle={t.subtitle} />
        <ol className="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          {/* Dashed line from the first numbered square to the last. */}
          <div aria-hidden="true" className="absolute start-7 end-[calc(25%-2rem)] top-7 hidden border-t-2 border-dashed border-sky/50 md:block" />
          {steps.map((key, index) => (
            <li key={key} className="relative flex gap-4 md:flex-col md:gap-0">
              {/* Numbered navy squares, as in the owner's brochure ("01", "02", "03"). */}
              <span className="relative grid size-14 shrink-0 place-items-center rounded-xl bg-navy text-lg font-bold text-white shadow-card ring-8 ring-surface">
                {String(index + 1).padStart(2, "0")}
                <span aria-hidden="true" className="absolute -bottom-1 -end-1 size-3 rounded-sm bg-sky" />
              </span>
              <div className="md:mt-5">
                <h3 className="text-lg font-bold text-navy">{t.steps[key].title}</h3>
                <p className="mt-1 text-ink-muted">{t.steps[key].text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
