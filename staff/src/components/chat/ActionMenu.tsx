"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";

export type MenuItem = { key: string; label: string; Icon: LucideIcon; danger?: boolean; onSelect: () => void };
/** Where the menu opens: the pointer, or the corner of the button that opened it. */
export type MenuPoint = { x: number; y: number };

/**
 * A small menu next to a message or under the three dots of a conversation, like Telegram's. It stays inside the screen, the first item gets the
 * keyboard, the arrow keys move between items, Escape or a click outside closes it. Items are 44 px tall so a thumb can hit them.
 */
export function ActionMenu({ at, items, label, onClose }: { at: MenuPoint; items: MenuItem[]; label: string; onClose: () => void }) {
  const menu = useRef<HTMLDivElement>(null);

  // Placed after it is measured: below and to the end of the point, moved back inside the window if it would stick out.
  useLayoutEffect(() => {
    const el = menu.current;
    if (!el) return;
    const margin = 8;
    const { width, height } = el.getBoundingClientRect();
    const left = Math.min(Math.max(margin, at.x), window.innerWidth - width - margin);
    const top = at.y + height + margin > window.innerHeight ? Math.max(margin, at.y - height) : at.y;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [at.x, at.y]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      return onClose();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const buttons = [...(menu.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    const index = buttons.indexOf(document.activeElement as HTMLElement);
    buttons[(index + (event.key === "ArrowDown" ? 1 : buttons.length - 1)) % buttons.length]?.focus();
  };

  return (
    <div className="fixed inset-0 z-50" onPointerDown={(event) => event.target === event.currentTarget && onClose()} onContextMenu={(event) => (event.preventDefault(), onClose())}>
      <div ref={menu} role="menu" aria-label={label} onKeyDown={onKeyDown} style={{ left: at.x, top: at.y }} className="fixed w-56 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl bg-white py-1 shadow-xl ring-1 ring-line">
        {items.map(({ key, label: text, Icon, danger, onSelect }) => (
          <button
            key={key}
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onSelect();
            }}
            className={`flex min-h-11 w-full items-center gap-3 px-4 text-start font-medium hover:bg-surface focus-visible:bg-surface ${danger ? "text-danger" : "text-navy"}`}
          >
            <Icon className={`size-[1.15rem] shrink-0 ${danger ? "" : "text-ink-muted"}`} aria-hidden="true" />
            <span className="min-w-0 truncate">{text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
