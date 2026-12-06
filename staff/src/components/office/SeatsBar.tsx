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
