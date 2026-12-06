import { cleanTexts, emptyTexts, type Img, type Texts, type TourItem, type TourTheme } from "./types";

/** The tour form's fields, as the person typed them (numbers are text until they are checked). */
export type TourValues = {
  photo: Img | null;
  photoCredit: string;
  focusX: number;
  focusY: number;
  title: Texts;
  text: Texts;
  location: Texts;
  category: Texts;
  theme: TourTheme | "";
  days: string;
  nights: string;
  rating: string;
  details: Texts;
  includes: Texts;
  highlight: Texts;
  featured: boolean;
  published: boolean;
};

export const blankTour = (): TourValues => ({
  photo: null, photoCredit: "", focusX: 50, focusY: 50, title: emptyTexts(), text: emptyTexts(), location: emptyTexts(), category: emptyTexts(), theme: "",
  days: "", nights: "", rating: "", details: emptyTexts(), includes: emptyTexts(), highlight: emptyTexts(), featured: false, published: true,
});

const copy = (texts: Texts | null): Texts => (texts ? { ...texts } : emptyTexts());
const asText = (value: number | null) => (value === null ? "" : String(value));

export const tourValues = (item: TourItem): TourValues => ({
  photo: item.photo, photoCredit: item.photoCredit ?? "", focusX: item.focusX, focusY: item.focusY, title: { ...item.title }, text: { ...item.text },
  location: copy(item.location), category: copy(item.category), theme: item.theme ?? "", days: asText(item.days), nights: asText(item.nights), rating: asText(item.rating),
  details: copy(item.details), includes: copy(item.includes), highlight: copy(item.highlight), featured: item.featured, published: item.published,
});

const optionalFields = ["location", "category", "details", "includes", "highlight"] as const;
type Problem = "english" | "invalid";
export type TourProblems = Partial<Record<"title" | "text" | (typeof optionalFields)[number] | "days" | "nights" | "rating", Problem>>;

/** A number typed in a box: null when empty, NaN when it is not a number (a comma counts as the decimal point). */
const number = (text: string): number | null => (text.trim() === "" ? null : /^\d+([.,]\d+)?$/.test(text.trim()) ? Number(text.trim().replace(",", ".")) : Number.NaN);
const wholeBetween = (text: string, min: number, max: number) => {
  const value = number(text);
  return value === null || (Number.isInteger(value) && value >= min && value <= max);
};

/** The names of the error texts (`website.errors.<name>`) each field gets; a field that is fine is left out. The API checks all of this again. */
export function checkTour(values: TourValues): TourProblems {
  const rating = number(values.rating);
  const problems: TourProblems = {
    title: values.title.en.trim() ? undefined : "english",
    text: values.text.en.trim() ? undefined : "english",
    days: wholeBetween(values.days, 1, 60) ? undefined : "invalid",
    nights: wholeBetween(values.nights, 0, 60) ? undefined : "invalid",
    rating: rating === null || (rating >= 1 && rating <= 5) ? undefined : "invalid",
  };
  // An optional text is either left empty in every language or has its English wording.
  for (const field of optionalFields) if (Object.keys(cleanTexts(values[field])).length > 0 && !values[field].en.trim()) problems[field] = "english";
  return Object.fromEntries(Object.entries(problems).filter(([, problem]) => problem !== undefined)) as TourProblems;
}

const optional = (texts: Texts) => (texts.en.trim() ? cleanTexts(texts) : null);

/** What to send to the API. */
export const tourBody = (values: TourValues) => ({
  title: cleanTexts(values.title),
  text: cleanTexts(values.text),
  location: optional(values.location),
  category: optional(values.category),
  theme: values.theme || null,
  days: number(values.days),
  nights: number(values.nights),
  rating: number(values.rating),
  details: optional(values.details),
  includes: optional(values.includes),
  highlight: optional(values.highlight),
  photoId: values.photo?.id ?? null,
  photoCredit: values.photoCredit.trim() || null,
  focusX: values.focusX,
  focusY: values.focusY,
  featured: values.featured,
  published: values.published,
});
