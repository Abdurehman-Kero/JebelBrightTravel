import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

// Each page loads only its own language; dictionaries never reach the browser as JavaScript.
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  om: () => import("./dictionaries/om").then((m) => m.om),
  am: () => import("./dictionaries/am").then((m) => m.am),
  ar: () => import("./dictionaries/ar").then((m) => m.ar),
  so: () => import("./dictionaries/so").then((m) => m.so),
  ti: () => import("./dictionaries/ti").then((m) => m.ti),
};

/** The current page's language, from the URL. Unknown languages render the 404 page. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: await dictionaries[locale]() };
}

export type { Dictionary };
