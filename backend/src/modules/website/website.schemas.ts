import { faqTopics, galleryCategories, MAX_VIDEO_LINK_LENGTH, packageIncludes, parseVideoLink, publishStatuses, serviceKeySchema, tourThemes, translatedTextSchema, videoCategories, videoShapes } from '@jebel/shared';
import { z } from 'zod';

// What the Staff Portal may send for each kind of website content. The create schemas fill in defaults (a new item is a
// draft: nothing reaches the public site until someone publishes it); the update schemas take any part of an item.

const text = translatedTextSchema;
const optionalText = translatedTextSchema.nullable();
const optionalId = z.uuid().nullable();
const percent = z.number().int().min(0).max(100);
const shortText = z.string().trim().max(12).nullable();

/**
 * A video address as typed by a person: a YouTube or TikTok link (or a YouTube id), or any other web address. What is kept is
 * where the video lives and, for YouTube and TikTok, the id the player is built from (see `parseVideoLink` in @jebel/shared).
 * A TikTok short link is looked up by the service when the video is saved.
 */
const videoLink = z
  .string()
  .trim()
  .min(1)
  .max(MAX_VIDEO_LINK_LENGTH)
  .transform((value, context) => {
    const link = parseVideoLink(value);
    if (link === null) {
      context.addIssue({ code: 'custom', message: 'This is not a link to a video' });
      return z.NEVER;
    }
    return link;
  });

export const reorderSchema = z.object({ ids: z.array(z.uuid()).min(1).max(500) });
export const idSchema = z.uuid();

// ── Gallery ────────────────────────────────────────────────────────────────────────────────────────────────────────
export const galleryCreateSchema = z.object({
  mediaId: z.uuid(),
  category: z.enum(galleryCategories),
  serviceKey: serviceKeySchema.nullable().default(null),
  focusX: percent.default(50),
  focusY: percent.default(50),
  caption: text,
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});
export const galleryUpdateSchema = z.object({
  mediaId: z.uuid().optional(),
  category: z.enum(galleryCategories).optional(),
  serviceKey: serviceKeySchema.nullable().optional(),
  focusX: percent.optional(),
  focusY: percent.optional(),
  caption: text.optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

// ── Trip videos ────────────────────────────────────────────────────────────────────────────────────────────────────
export const videoCreateSchema = z.object({
  link: videoLink,
  /** Left out, a TikTok video is upright (`phone`) and any other is `wide`. */
  shape: z.enum(videoShapes).optional(),
  category: z.enum(videoCategories),
  duration: shortText.default(null),
  title: text,
  /** A cover picture already uploaded. Left out, a YouTube video's cover is fetched once and saved in our storage (other sites give none). */
  coverId: optionalId.default(null),
  published: z.boolean().default(false),
});
export const videoUpdateSchema = z.object({
  link: videoLink.optional(),
  shape: z.enum(videoShapes).optional(),
  category: z.enum(videoCategories).optional(),
  duration: shortText.optional(),
  title: text.optional(),
  coverId: optionalId.optional(),
  published: z.boolean().optional(),
});

// ── Traveler stories (testimonials, with or without a video) ───────────────────────────────────────────────────────
const name = z.string().trim().min(2).max(120);
export const storyCreateSchema = z.object({
  name,
  serviceKey: serviceKeySchema.nullable().default(null),
  text,
  detail: optionalText.default(null),
  link: videoLink.nullable().default(null),
  shape: z.enum(videoShapes).optional(),
  duration: shortText.default(null),
  coverId: optionalId.default(null),
  /** Published only with the traveler's consent. */
  consentGiven: z.boolean().default(false),
  published: z.boolean().default(false),
});
export const storyUpdateSchema = z.object({
  name: name.optional(),
  serviceKey: serviceKeySchema.nullable().optional(),
  text: text.optional(),
  detail: optionalText.optional(),
  link: videoLink.nullable().optional(),
  shape: z.enum(videoShapes).optional(),
  duration: shortText.optional(),
  coverId: optionalId.optional(),
  consentGiven: z.boolean().optional(),
  published: z.boolean().optional(),
});

// ── Announcement posters ───────────────────────────────────────────────────────────────────────────────────────────
const offerBase = {
  title: text,
  text: optionalText,
  serviceKey: serviceKeySchema.nullable(),
  imageId: optionalId,
  linkUrl: z.url().max(500).nullable(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  status: z.enum(publishStatuses),
};
export const offerCreateSchema = z
  .object({
    ...offerBase,
    text: offerBase.text.default(null),
    serviceKey: offerBase.serviceKey.default(null),
    imageId: offerBase.imageId.default(null),
    linkUrl: offerBase.linkUrl.default(null),
    status: offerBase.status.default('draft'),
  })
  .refine((offer) => offer.endsAt >= offer.startsAt, { message: 'The end date is before the start date', path: ['endsAt'] });
export const offerUpdateSchema = z.object({
  title: offerBase.title.optional(),
  text: offerBase.text.optional(),
  serviceKey: offerBase.serviceKey.optional(),
  imageId: offerBase.imageId.optional(),
  linkUrl: offerBase.linkUrl.optional(),
  startsAt: offerBase.startsAt.optional(),
  endsAt: offerBase.endsAt.optional(),
  status: offerBase.status.optional(),
});

// ── FAQ ────────────────────────────────────────────────────────────────────────────────────────────────────────────
export const faqCreateSchema = z.object({
  topic: z.enum(faqTopics),
  question: text,
  answer: text,
  published: z.boolean().default(false),
});
export const faqUpdateSchema = z.object({
  topic: z.enum(faqTopics).optional(),
  question: text.optional(),
  answer: text.optional(),
  published: z.boolean().optional(),
});

// ── Umrah levels, tours and Umrah departures ──────────────────────────────────────────────────────────────────────────
/** A calendar day as a person picks it (the date field of a form): `2027-01-12`. */
const day = z.iso.date();

/** A level of Umrah (Economy, Standard, Ramadan...): the package the departures belong to. */
export const levelCreateSchema = z.object({ title: text, published: z.boolean().default(false) });
export const levelUpdateSchema = z.object({ title: text.optional(), published: z.boolean().optional() });

/**
 * A tour package inside Ethiopia: a card on the home and tours pages and a page of its own. Only the name and the short
 * description are required; a part left empty is left out of the page. `includes` is typed one per line.
 */
const tourFields = {
  location: optionalText,
  category: optionalText,
  theme: z.enum(tourThemes).nullable(),
  days: z.number().int().min(1).max(60).nullable(),
  nights: z.number().int().min(0).max(60).nullable(),
  /** Kept with one decimal. */
  rating: z.number().min(1).max(5).nullable(),
  details: optionalText,
  includes: optionalText,
  highlight: optionalText,
  photoId: optionalId,
  photoCredit: z.string().trim().max(160).nullable(),
};
export const tourCreateSchema = z.object({
  title: text,
  text,
  location: tourFields.location.default(null),
  category: tourFields.category.default(null),
  theme: tourFields.theme.default(null),
  days: tourFields.days.default(null),
  nights: tourFields.nights.default(null),
  rating: tourFields.rating.default(null),
  details: tourFields.details.default(null),
  includes: tourFields.includes.default(null),
  highlight: tourFields.highlight.default(null),
  photoId: tourFields.photoId.default(null),
  photoCredit: tourFields.photoCredit.default(null),
  focusX: percent.default(50),
  focusY: percent.default(50),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});
export const tourUpdateSchema = z.object({
  title: text.optional(),
  text: text.optional(),
  location: tourFields.location.optional(),
  category: tourFields.category.optional(),
  theme: tourFields.theme.optional(),
  days: tourFields.days.optional(),
  nights: tourFields.nights.optional(),
  rating: tourFields.rating.optional(),
  details: tourFields.details.optional(),
  includes: tourFields.includes.optional(),
  highlight: tourFields.highlight.optional(),
  photoId: tourFields.photoId.optional(),
  photoCredit: tourFields.photoCredit.optional(),
  focusX: percent.optional(),
  focusY: percent.optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});
/** The other places of the tours page: names of places, kept in Latin letters, in the order they are shown. */
export const tourPlacesSchema = z.object({ places: z.array(z.string().trim().min(1).max(60)).max(60) });

/**
 * A page text in every language. English may be empty only for a legal page (that removes its text); the service checks that, because
 * it depends on which text it is. Languages left empty are dropped before saving.
 */
export const pageTextSchema = z.object({
  value: z
    .object({
      en: z.string().max(30_000).default(''),
      om: z.string().max(30_000).optional(),
      am: z.string().max(30_000).optional(),
      ar: z.string().max(30_000).optional(),
      so: z.string().max(30_000).optional(),
      ti: z.string().max(30_000).optional(),
    })
    .strict(),
});
export const pageTextKeySchema = z.string().regex(/^[A-Za-z]+(\.[A-Za-z]+)*$/).max(80);

/** One Umrah departure. `shown` is whether the website lists it; seats left are worked out (capacity, minus what is held and taken). */
export const departureCreateSchema = z.object({
  levelId: z.uuid(),
  date: day,
  returnDate: day.nullable().default(null),
  capacity: z.number().int().min(0).max(1000),
  seatsSold: z.number().int().min(0).max(1000).default(0),
  hotelDistanceM: z.number().int().min(0).max(50000).nullable().default(null),
  includes: z.array(z.enum(packageIncludes)).max(packageIncludes.length).default([]),
  shown: z.boolean().default(false),
});
export const departureUpdateSchema = z.object({
  levelId: z.uuid().optional(),
  date: day.optional(),
  returnDate: day.nullable().optional(),
  capacity: z.number().int().min(0).max(1000).optional(),
  seatsSold: z.number().int().min(0).max(1000).optional(),
  hotelDistanceM: z.number().int().min(0).max(50000).nullable().optional(),
  includes: z.array(z.enum(packageIncludes)).max(packageIncludes.length).optional(),
  shown: z.boolean().optional(),
});

// ── Contact details, hours, social links ───────────────────────────────────────────────────────────────────────────
const socialUrl = z.url().max(300).optional();
export const siteSchema = z.object({
  /**
   * The first phone is the main one (the call and chat buttons use it). `tel` is the international number without spaces;
   * `whatsapp` and `telegram` say whether people can reach that number there.
   */
  phones: z
    .array(
      z.object({
        display: z.string().trim().min(3).max(40),
        tel: z.string().regex(/^\+\d{8,15}$/, 'Use the international form, for example +251912289996'),
        whatsapp: z.boolean().default(false),
        telegram: z.boolean().default(false),
      }),
    )
    .max(6),
  emails: z.array(z.object({ label: z.string().trim().min(1).max(60), address: z.email().max(254) })).max(4),
  /** The address, one line per row (names of places stay as written, in Latin letters). */
  address: z
    .object({ lines: z.array(z.string().trim().min(1).max(120)).max(6), city: z.string().trim().max(80).optional(), country: z.string().trim().max(2).optional() })
    .nullable(),
  mapUrl: z.url().max(500).nullable(),
  hours: optionalText,
  socials: z.object({ facebook: socialUrl, instagram: socialUrl, youtube: socialUrl, tiktok: socialUrl, telegram: socialUrl, x: socialUrl }).strict(),
  licenseNumber: z.string().trim().max(60).nullable(),
});
