"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { isWritingBox } from "./writing-box";

type Props = { heading: string; closeLabel: string; /** What a screen reader calls the window; the heading when left out. */ label?: string; /** "medium" for a single column of forms. */ size?: keyof typeof widths; children: ReactNode };

const widths = { wide: "sm:w-[min(74rem,calc(100%-2rem))]", medium: "sm:w-[min(54rem,calc(100%-2rem))]" };

/**
 * The window a record (a booking, a customer, a departure, a kind of website content) opens in over its list: the browser's own modal dialog, the whole
 * screen on a phone and a large panel on wider screens. The address is the record's, so closing it (the X or Escape) is the same as the
 * browser's Back button. So that something half written is not lost by accident, a click beside it does not close it, and Escape pressed
 * while writing only leaves the box (a second press closes).
 */
export function RecordWindow({ heading, closeLabel, label, size = "wide", children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    // The window belongs over the list. Next.js would also open it over another record's own page (a booking from the bell, or after "New
    // booking" there), putting two of them on one screen with the same field names: that one is loaded as a page instead.
    if (document.querySelector("[data-record-page]")) return window.location.reload();
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label ?? heading}
      onClose={(event) => {
        // In React the event of a window opened inside this one arrives here too.
        if (event.target === event.currentTarget) router.back();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isWritingBox(event.target)) return;
        event.preventDefault();
        event.target.blur();
      }}
      className={`m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-surface text-start text-navy backdrop:bg-night/60 open:flex sm:m-auto sm:h-[94dvh] sm:rounded-3xl sm:shadow-pop ${widths[size]}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2 sm:px-6 sm:py-3">
        <p className="min-w-0 text-lg font-bold text-night">{heading}</p>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={closeLabel} className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-50 text-night transition-colors hover:bg-night-btn hover:text-white">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] sm:p-6">{children}</div>
    </dialog>
  );
}
