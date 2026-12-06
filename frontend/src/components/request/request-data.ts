import { localeInfo, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** What the request form offers, in the visitor's language: used by the request page and by the pop-up. */
export function requestOptions(t: Dictionary, locale: Locale) {
  return {
    t: t.request,
    services: [
      { value: "umrah", label: t.nav.umrah },
      { value: "hajj", label: t.nav.hajj },
      { value: "flights", label: t.services.items.flights.title },
      { value: "visas", label: t.nav.visas },
      { value: "tours", label: t.services.items.tours.title },
      { value: "hotels", label: t.services.items.hotels.title },
      { value: "transport", label: t.services.items.transport.title },
    ],
    languages: locales.map((l) => ({ value: l, label: localeInfo[l].nativeName })),
    /** An example sentence as the placeholder of the details field, for the services that have one. */
    examples: t.request.examples as Record<string, string>,
    defaultLanguage: locale,
  };
}
