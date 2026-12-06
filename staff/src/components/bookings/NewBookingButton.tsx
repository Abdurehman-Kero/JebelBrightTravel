"use client";

import { useState, type ReactNode } from "react";
import type { ContactLanguage } from "@/components/office/types";
import type { NewBookingLabels } from "./new-booking-labels";
import { NewBookingDialog } from "./NewBookingDialog";

type Props = { t: NewBookingLabels; defaultLanguage: ContactLanguage; className: string; label: string; children: ReactNode };

/** A "New Booking" button, wherever it stands: it opens the form in a window over the page you are on. */
export function NewBookingButton({ t, defaultLanguage, className, label, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <NewBookingDialog t={t} defaultLanguage={defaultLanguage} onClosed={() => setOpen(false)} />}
    </>
  );
}
