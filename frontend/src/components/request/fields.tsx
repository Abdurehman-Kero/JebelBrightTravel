import type { ReactNode } from "react";

/** The look of the request form's boxes. */
export const field =
  "h-12 w-full rounded-xl border border-line bg-white px-4 text-navy placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-sky-700 aria-[invalid=true]:border-red-600";

/** A label, the control, a hint and an error, tied together for screen readers (`id` is the control's own id). */
export function Field({ id, title, help, error, children }: { id: string; title: string; help?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy">
        {title}
      </label>
      <div className="mt-1.5">{children}</div>
      {help && !error && (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-ink-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
