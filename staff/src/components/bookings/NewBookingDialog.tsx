"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import type { ContactLanguage } from "@/components/office/types";
import type { NewBookingLabels } from "./new-booking-labels";
import { NewBookingForm } from "./NewBookingForm";

type Props = { t: NewBookingLabels; defaultLanguage: ContactLanguage; onClosed: () => void };

/**
 * The "New booking" window: the browser's own modal dialog (the page behind cannot be reached, Escape closes it, and the focus goes back to
 * the button). It fills the screen on a phone and sits in the middle on wider screens. A click beside it does not close it, so nothing typed
 * is lost by accident. While the booking is being saved it stays open; then the new booking's page opens.
 */
export function NewBookingDialog({ t, defaultLanguage, onClosed }: Props) {
  const n = t.newBooking;
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const [, startTransition] = useTransition();
  const titleId = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node || node.open) return;
    node.showModal();
    node.querySelector<HTMLInputElement>("#nb-name")?.focus();
  }, []);

  const close = () => dialog.current?.close();
  // In one transition, so the window stays until the booking's page is there to take its place.
  const openBooking = (reference: string) =>
    startTransition(() => {
      router.push(`/bookings/${reference}`);
      // On the bookings list the booking opens in a window over it: the list behind is read again, so it has the new one.
      router.refresh();
      onClosed();
    });

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (busy) event.preventDefault();
      }}
      onClose={onClosed}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-white text-start text-navy backdrop:bg-night/60 open:flex sm:m-auto sm:h-fit sm:max-h-[min(92dvh,54rem)] sm:w-[min(48rem,calc(100%-2rem))] sm:rounded-3xl sm:shadow-pop"
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
        <div className="min-w-0">
          <h2 id={titleId} className="text-xl font-bold text-night sm:text-2xl">
            {n.title}
          </h2>
          <p className="mt-0.5 text-sm text-ink-muted">{n.subtitle}</p>
        </div>
        <button type="button" onClick={close} disabled={busy} aria-label={t.common.cancel} className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-50 text-night transition-colors hover:bg-night-btn hover:text-white disabled:opacity-60">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <NewBookingForm t={t} defaultLanguage={defaultLanguage} onCancel={close} onBusy={setBusy} onCreated={openBooking} />
    </dialog>
  );
}
