import { Check } from "lucide-react";
import { stageSteps } from "@/components/bookings/types";
import type { DbStage } from "@/components/office/types";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import type { BookingLabels } from "./labels";

/**
 * Where the booking is on its eight stages. Wide screens: a labelled stepper (done: navy tick, now: sky, next: outline).
 * Phones: "Step 5 of 8" and a segmented bar, because eight labels do not fit. A completed trip has every step ticked.
 */
export function StageProgress({ stage, labels }: { stage: DbStage; labels: BookingLabels }) {
  const total = stageSteps.length;
  const found = (stageSteps as readonly DbStage[]).indexOf(stage);
  const done = stage === "completed";
  const current = done ? total : found;
  const line = (on: boolean) => `absolute top-4 h-0.5 w-1/2 ${on ? "bg-navy" : "bg-line"}`;
  const name = (s: DbStage) => labels.office.stages[s];

  return (
    <Card className="p-4 sm:p-5">
      <div className="md:hidden">
        <p className="text-sm font-semibold text-navy">
          {fmt(labels.booking.stepOf, { n: Math.min(current + 1, total), total })} · {name(stage)}
        </p>
        <ol aria-label={labels.booking.progress} className="mt-3 grid grid-cols-8 gap-1">
          {stageSteps.map((s, i) => (
            <li key={s} aria-current={i === current ? "step" : undefined} className={`h-1.5 rounded-full ${i < current ? "bg-navy" : i === current ? "bg-sky" : "bg-line"}`}>
              <span className="sr-only">{name(s)}</span>
            </li>
          ))}
        </ol>
      </div>

      <ol aria-label={labels.booking.progress} className="hidden grid-cols-8 md:grid">
        {stageSteps.map((s, i) => (
          <li key={s} aria-current={i === current ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && <span aria-hidden="true" className={`${line(i <= current)} start-0`} />}
            {i < total - 1 && <span aria-hidden="true" className={`${line(i < current)} end-0`} />}
            <span
              aria-hidden="true"
              className={`relative grid size-8 place-items-center rounded-full text-xs font-bold ${
                i < current ? "bg-navy text-white" : i === current ? "bg-sky text-navy ring-4 ring-sky-100" : "bg-white text-ink-muted ring-2 ring-line"
              }`}
            >
              {i < current ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={`px-1 text-xs leading-tight ${i === current ? "font-bold text-navy" : i < current ? "font-semibold text-navy" : "text-ink-muted"}`}>{name(s)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
