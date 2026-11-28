import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * The texts the booking screen needs. The screen is a client component, so only these parts of the dictionary are
 * sent to the browser, not the whole thing.
 */
export type BookingLabels = Pick<Dictionary, "booking" | "stages" | "payments" | "sources" | "roles" | "common" | "timer">;

export const bookingLabels = (t: Dictionary): BookingLabels => ({
  booking: t.booking,
  stages: t.stages,
  payments: t.payments,
  sources: t.sources,
  roles: t.roles,
  common: t.common,
  timer: t.timer,
});
