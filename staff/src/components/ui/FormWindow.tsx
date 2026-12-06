"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { isWritingBox } from "./writing-box";

type Props = { title: string; /** A line under the title: what is being changed, or what to know. */ help?: string; closeLabel: string; /** While something is being saved the window stays. */ busy?: boolean; onClose: () => void; children: ReactNode };

/** The Save and Cancel row of a form in a window: it stays at the bottom while the fields scroll. */
export const windowFooter = "sticky -bottom-4 z-10 -mx-4 -mb-4 border-t border-line bg-white px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6";

/**
 * The window every "add" and "edit" form opens in: the browser's own modal dialog, the whole screen on a phone and a panel in the middle on
 * wider screens, also on top of a record's window. It exists while it is shown: render it to open it, stop rendering it to close it, and the
 * keyboard goes back to the button that opened it. A click beside it does not close it. Escape closes it, but once something has been typed
 * the first Escape only leaves the box.
 */
export function FormWindow({ title, help, closeLabel, busy = false, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const typed = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    // A moment later, so that a window this one belongs to (a booking over its list) is already open and this one lands on top of it.
    // (A timer, not an animation frame: a page the browser is not drawing gets no frames.)
    const timer = setTimeout(() => {
      const node = dialog.current;
      const box = body.current;
      if (!node || !box || node.open) return;
      node.showModal();
      // The keyboard goes into the first box, when it can be seen without scrolling.
      const field = box.querySelector<HTMLElement>("input:not([type=file], [type=checkbox], [type=radio], [readonly]), select, textarea");
      const seen = field && field.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom;
      (seen ? field : box).focus({ preventScroll: true });
    });
    return () => {
      clearTimeout(timer);
      setTimeout(() => {
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // These events also reach the elements around a window in React: they are this window's alone.
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        if (busy) return event.preventDefault();
        if (typed.current && isWritingBox(event.target)) {
          event.preventDefault();
          event.target.blur();
        }
      }}
      onInput={() => (typed.current = true)}
      onCancel={(event) => {
        event.stopPropagation();
        if (busy) event.preventDefault();
      }}
      onClose={(event) => {
        event.stopPropagation();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-white text-start text-navy backdrop:bg-night/60 open:flex sm:m-auto sm:h-fit sm:max-h-[92dvh] sm:w-[min(44rem,calc(100%-2rem))] sm:rounded-3xl sm:shadow-pop"
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
        <div className="min-w-0 self-center">
          <h2 id={titleId} className="text-xl font-bold text-night">{title}</h2>
          {help && <p dir="auto" className="mt-0.5 break-words text-sm text-night-soft">{help}</p>}
        </div>
        <button type="button" onClick={() => dialog.current?.close()} disabled={busy} aria-label={closeLabel} className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-50 text-night transition-colors hover:bg-night-btn hover:text-white disabled:opacity-60">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div ref={body} tabIndex={-1} className="min-h-0 flex-auto overflow-y-auto overscroll-contain p-4 outline-none sm:p-6">{children}</div>
    </dialog>
  );
}
