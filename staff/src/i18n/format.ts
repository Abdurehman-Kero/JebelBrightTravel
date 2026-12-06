import { localeInfo, type Locale } from "./config";

/** Fills {name} placeholders: fmt("Travelers: {n}", { n: 3 }) -> "Travelers: 3". */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/**
 * Keeps a Latin name or an amount ("185,000 ETB") in one piece inside right-to-left text, where numbers next to Arabic
 * letters would otherwise be reordered ("ETB 185,000"). For strings that cannot hold markup; in JSX use <bdi dir="ltr">.
 */
export function isolate(text: string, locale: Locale): string {
  return localeInfo[locale].dir === "rtl" ? `⁦${text}⁩` : text;
}

// Numbers and dates are written by the code below, not by `Intl`. The same screens are rendered on the server (Node) and
// again in the browser, and the two carry different language data: Node knows Afaan Oromoo dates, Edge does not, so
// `Intl` gave "Ama 12, 2027" on the server and "Jan 12, 2027" in the browser, and React refused to hydrate the page.
// Fixed tables give every device the same text. Digits are always 0-9, also in Arabic.

/** The thousands separator of each language (all four use a comma with 0-9 digits). */
const GROUP: Record<Locale, string> = { en: ",", om: ",", am: ",", ar: "," };

/** A whole number with thousands separators: 185000 -> "185,000". The currency (ETB) is added by <Money>. */
export function formatNumber(amount: number, locale: Locale): string {
  return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, GROUP[locale]);
}

/** Short month names. Afaan Oromoo and Amharic use the Gregorian months here (Amharic spelled as on the website). */
const MONTHS: Record<Locale, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  om: ["Ama", "Gur", "Bit", "Ebl", "Cam", "Wax", "Ado", "Hag", "Ful", "Onk", "Sad", "Mud"],
  am: ["ጃን", "ፌብ", "ማርች", "ኤፕሪ", "ሜይ", "ጁን", "ጁላይ", "ኦገስ", "ሴፕቴ", "ኦክቶ", "ኖቬም", "ዲሴም"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

/** An ISO date (YYYY-MM-DD) as "12 Jan 2027" in the interface language. Fixed dates only, no "now". */
export function formatDate(iso: string, locale: Locale): string {
  const [year, month, day] = iso.split("-").map(Number);
  const name = MONTHS[locale][month - 1];
  if (locale === "om") return `${name} ${day}, ${year}`;
  if (locale === "am") return `${name} ${day} ${year}`;
  return `${day} ${name} ${year}`;
}

/** The day and short month of an ISO date, for the date tile of a list. */
export function dayAndMonth(iso: string, locale: Locale): { day: number; month: string } {
  const [, month, day] = iso.split("-").map(Number);
  return { day, month: MONTHS[locale][month - 1] };
}

/** The date in the Dashboard's greeting: "Dec 5, 2026" in English, the usual form in the other languages. */
export function formatDayTitle(iso: string, locale: Locale): string {
  if (locale !== "en") return formatDate(iso, locale);
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS.en[month - 1]} ${day}, ${year}`;
}

/** "AH" from "Abdi Hassan": for avatars. */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
}
