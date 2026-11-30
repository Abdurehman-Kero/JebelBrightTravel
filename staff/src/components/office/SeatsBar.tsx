import { percent } from "./format";

/** How full a departure is: seats taken (navy) and held for waiting quotes (sky) out of all seats. The words are in `label` for screen readers. */
export function SeatsBar({ sold, held, capacity, label }: { sold: number; held: number; capacity: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="h-2.5 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
      <div className="flex h-full">
        <span className="bg-navy" style={{ width: `${percent(sold, capacity)}%` }} />
        <span className="bg-sky" style={{ width: `${Math.min(percent(held, capacity), 100 - percent(sold, capacity))}%` }} />
      </div>
    </div>
  );
}

/** One readiness line: a sentence such as "Documents checked: 1 of 3" and a bar (green once everyone has it). */
export function ReadyBar({ label, done, total }: { label: string; done: number; total: number }) {
  const complete = total > 0 && done >= total;
  return (
    <div>
      <p className={`text-sm ${complete ? "font-semibold text-success" : "text-navy"}`}>{label}</p>
      <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
        <div className={complete ? "h-full bg-success" : "h-full bg-sky"} style={{ width: `${percent(done, total)}%` }} />
      </div>
    </div>
  );
}
