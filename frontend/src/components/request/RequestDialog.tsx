"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";

/**
 * The pop-up around the request form: a sheet from the bottom on phones, a window in the middle on wider screens, the page
 * behind it where it was. The address says it is open (/request), so the browser's Back closes it and a reload shows the
 * full page. It closes with its X, Escape or Back, not by tapping outside, so nothing typed is lost by accident.
 */
export function RequestDialog({ title, subtitle, closeLabel, children }: { title: ReactNode; subtitle: string; closeLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  // The router keeps a closed pop-up around; it shows only while the address is the request's.
  const open = usePathname().endsWith("/request");
  const hiding = useRef(false);
  const heading = useId();

  // Opened and closed with the page's life: Next hides the previous screen instead of removing it, and a hidden modal
  // window must not keep the rest of the page locked.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    hiding.current = false;
    if (!dialog.open) dialog.showModal();
    return () => {
      hiding.current = true;
      dialog.close();
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      // Escape closes the window by itself; the address then follows, once. (Closed by us as the page changes, it does nothing.)
      onClose={() => {
        if (!hiding.current) router.back();
      }}
      className="mx-0 mb-0 mt-auto max-h-[94dvh] w-full max-w-full flex-col overflow-hidden rounded-t-3xl border-0 bg-white p-0 text-navy shadow-pop backdrop:bg-navy-950/70 open:flex open:animate-sheet-up sm:m-auto sm:max-h-[min(92dvh,46rem)] sm:max-w-xl sm:rounded-2xl sm:open:animate-viewer-in"
    >
      <header className="relative shrink-0 bg-navy px-5 pb-4 pt-5 text-white sm:px-7 sm:pb-5 sm:pt-6">
        <span aria-hidden="true" className="block h-[3px] w-8 rounded-full bg-sky" />
        <h2 id={heading} className="mt-3 pe-10 text-xl font-bold leading-tight sm:text-2xl">
          {title}
        </h2>
        {/* Very short phones keep the room for the form. */}
        <p className="mt-1.5 max-w-md text-[0.8125rem] leading-relaxed text-white/75 sm:text-sm [@media(max-height:38rem)]:hidden">{subtitle}</p>
        <button type="button" onClick={() => router.back()} aria-label={closeLabel} title={closeLabel} className="absolute end-3 top-3 grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:end-4 sm:top-4">
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
