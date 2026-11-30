// The button looks of the staff-management screens, kept in one place.

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-70";

/** The main action of a form: navy, white text. */
export const buttonPrimary = `${base} bg-navy text-white hover:bg-navy-800`;
/** A secondary action: outlined. */
export const buttonOutline = `${base} text-navy ring-1 ring-inset ring-line hover:bg-surface`;
/** A low-key action (cancel, close): no outline. */
export const buttonQuiet = `${base} text-sky-700 hover:bg-sky-50`;
/** An action that switches someone off: red text. */
export const buttonDanger = `${base} text-danger ring-1 ring-inset ring-danger/30 hover:bg-danger-50`;
