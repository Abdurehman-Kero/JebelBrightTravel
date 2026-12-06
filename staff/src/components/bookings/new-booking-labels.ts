import type { Dictionary } from "@/i18n/dictionaries/en";

/** The words of the "New booking" window: the server picks them from the dictionary and hands them to the button that opens it. */
export type NewBookingLabels = Pick<Dictionary, "newBooking" | "services" | "office"> & { auth: Pick<Dictionary["auth"], "errors">; common: Pick<Dictionary["common"], "cancel"> };

export function newBookingLabels(t: Dictionary): NewBookingLabels {
  return { newBooking: t.newBooking, services: t.services, office: t.office, auth: { errors: t.auth.errors }, common: { cancel: t.common.cancel } };
}
