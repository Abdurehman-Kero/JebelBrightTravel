import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * The texts the booking screen needs. The screen is a client component, so only these parts of the dictionary are
 * sent to the browser, not the whole thing.
 */
export type BookingLabels = Pick<Dictionary, "booking" | "office" | "services" | "common" | "sources"> & { auth: Pick<Dictionary["auth"], "errors"> };

export const bookingLabels = (t: Dictionary): BookingLabels => ({
  booking: t.booking,
  office: t.office,
  services: t.services,
  common: t.common,
  sources: t.sources,
  auth: t.auth,
});
