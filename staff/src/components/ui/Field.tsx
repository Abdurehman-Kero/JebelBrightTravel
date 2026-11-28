import type { ReactNode } from "react";

/** The look of every text box, select and text area. A field with an error gets a red border (and a message). */
export const fieldClass =
  "w-full rounded-xl border border-line bg-white px-3 text-navy placeholder:text-ink-muted/70 aria-[invalid=true]:border-danger disabled:bg-surface";

/** A label, the control, a hint and an error message, tied together for screen readers. */
export function Field({ id, label, help, error, children }: { id: string; label: string; help?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      ) : (
        help && (
          <p id={`${id}-help`} className="mt-1.5 text-sm text-ink-muted">
            {help}
          </p>
        )
      )}
    </div>
  );
}
