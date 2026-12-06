"use client";

import { EllipsisVertical, type LucideIcon } from "lucide-react";

export type MenuItem = { key: string; label: string; Icon: LucideIcon; onSelect: () => void };

/**
 * The round "three dots" button of a person's row and the small menu it opens. A <details data-popover>, like the account
 * menu of the sidebar: it works without scripts, and `PopoverBehavior` (in the portal layout) closes it on Escape or a
 * click outside; choosing an item closes it here. `className` is how the menu is placed (it replaces the default `relative`).
 */
export function PersonMenu({ label, items, className = "" }: { label: string; items: MenuItem[]; className?: string }) {
  return (
    <details data-popover className={className || "relative"}>
      <summary
        aria-label={label}
        title={label}
        className="grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-navy ring-1 ring-inset ring-line transition-colors hover:bg-sky-50 [&::-webkit-details-marker]:hidden"
      >
        <EllipsisVertical className="size-5" aria-hidden="true" />
      </summary>
      <div className="absolute end-0 top-full z-30 mt-2 grid min-w-52 grid-cols-1 gap-1 rounded-2xl bg-white p-2 shadow-pop ring-1 ring-line">
        {items.map(({ key, label: text, Icon, onSelect }) => (
          <button
            key={key}
            type="button"
            onClick={(event) => {
              event.currentTarget.closest("details")?.removeAttribute("open");
              onSelect();
            }}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-start text-[0.95rem] font-medium text-navy hover:bg-surface"
          >
            <Icon className="size-5 shrink-0 text-royal" aria-hidden="true" />
            {text}
          </button>
        ))}
      </div>
    </details>
  );
}
