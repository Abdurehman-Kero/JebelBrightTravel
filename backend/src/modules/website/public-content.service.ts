import { Injectable } from '@nestjs/common';
import { isPageTextKey, type TranslatedText } from '@jebel/shared';
import { PrismaService } from '../../database/prisma.service.js';
import { isoDay, lengthInDays, seatsLeftOf } from './departure-fields.js';
import { topicOf } from './faq-topics.js';
import { fromTenths, linesOf, optionalTranslation, tourSlug } from './tour-fields.js';
import { videoDto } from './video-fields.js';
import { hasLines, type SiteEmail, type SitePhone } from './website-content.service.js';

/** A picture as the website uses it: an address on the website's own domain (`/media/<key>`, forwarded to the API) and its size. */
export interface PublicImage {
  url: string;
  width: number;
  height: number;
}
const image = (asset: { fileKey: string; width: number | null; height: number | null } | null): PublicImage | null =>
  asset ? { url: `/media/${asset.fileKey}`, width: asset.width ?? 0, height: asset.height ?? 0 } : null;
const translated = (value: unknown): TranslatedText => value as TranslatedText;
const hasEnglish = (value: unknown): value is TranslatedText => typeof (value as { en?: unknown } | null)?.en === 'string' && (value as { en: string }).en.trim() !== '';

/**
 * What the public website may read. Only published content, in the shape the pages need, and NEVER a price (decision D1:
 * no price on a public page or in a public answer). Texts are returned in all their languages: the page picks the visitor's.
 */
@Injectable()
export class PublicContentService {
  constructor(private readonly prisma: PrismaService) {}

  async gallery() {
    const rows = await this.prisma.galleryItem.findMany({ where: { published: true }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { media: true } });
    return rows.map((row) => ({
      id: row.id,
      image: image(row.media)!,
      category: row.category,
      service: row.serviceKey,
      focusX: row.focusX,
      focusY: row.focusY,
      caption: translated(row.caption),
      featured: row.featured,
    }));
  }

  async videos() {
    const rows = await this.prisma.video.findMany({ where: { published: true }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { cover: true } });
    return rows.map((row) => ({ id: row.id, video: videoDto(row.provider, row.externalId, row.url, row.shape)!, category: row.category, duration: row.duration, title: translated(row.title), cover: image(row.cover) }));
  }

  /** Stories published with the traveler's consent. */
  async stories() {
    const rows = await this.prisma.testimonial.findMany({ where: { published: true, consentGiven: true }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { cover: true } });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      service: row.serviceKey,
      text: translated(row.text),
      detail: hasEnglish(row.detail) ? row.detail : null,
      video: videoDto(row.videoProvider, row.videoId, row.videoUrl, row.videoShape),
      duration: row.duration,
      cover: image(row.cover),
    }));
  }

  /** Posters that are published and whose dates include today. */
  async offers(now = new Date()) {
    const rows = await this.prisma.offer.findMany({
      where: { status: 'published', startsAt: { lte: now }, endsAt: { gte: now } },
      orderBy: [{ startsAt: 'desc' }, { createdAt: 'desc' }],
      include: { image: true },
    });
    return rows.map((row) => ({
      id: row.id,
      image: image(row.image),
      title: translated(row.title),
      text: hasEnglish(row.text) ? row.text : null,
      service: row.serviceKey,
      linkUrl: row.linkUrl,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
    }));
  }

  /**
   * The Umrah departures the website lists: shown ones (not closed) that have not left yet, of a published level, soonest first.
   * Only what a card shows, and the seats LEFT (not the capacity or who booked). Never a price (decision D1).
   */
  async departures(now = new Date()) {
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const rows = await this.prisma.departure.findMany({
      where: { status: { not: 'closed' }, departureDate: { gte: today }, package: { serviceKey: 'umrah', status: 'published' } },
      orderBy: [{ departureDate: 'asc' }, { package: { position: 'asc' } }],
      include: { package: true },
    });
    return rows.map((row) => ({
      id: row.id,
      level: translated(row.package.title),
      date: isoDay(row.departureDate),
      days: lengthInDays(row.departureDate, row.returnDate),
      seatsLeft: seatsLeftOf(row),
      hotelDistanceM: row.hotelDistanceM,
      includes: row.includes,
    }));
  }

  /** The published tour packages (their cards and their pages), in the order staff set, and the other places the tours page names. */
  async tours() {
    const rows = await this.prisma.package.findMany({
      where: { serviceKey: 'tour', status: 'published' },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      include: { media: { orderBy: { position: 'asc' }, take: 1, include: { media: true } } },
    });
    const settings = await this.prisma.siteSettings.findUnique({ where: { id: 'site' } });
    return {
      tours: rows.map((row) => ({
        id: row.id,
        slug: tourSlug(row.slug),
        title: translated(row.title),
        text: translated(row.summary),
        location: optionalTranslation(row.location),
        category: optionalTranslation(row.category),
        theme: row.theme,
        days: row.lengthDays,
        nights: row.nights,
        rating: fromTenths(row.ratingTenths),
        details: optionalTranslation(row.details),
        includes: linesOf(row.inclusions),
        highlight: optionalTranslation(row.highlight),
        photo: image(row.media[0]?.media ?? null),
        photoCredit: row.media[0] ? row.photoCredit : null,
        focusX: row.focusX,
        focusY: row.focusY,
        featured: row.featured,
      })),
      places: Array.isArray(settings?.tourPlaces) ? (settings.tourPlaces as unknown[]).filter((place): place is string => typeof place === 'string') : [],
    };
  }

  /** The page texts staff wrote (About, why us, how it works, legal pages), by key. A key that is not here shows the website's built-in wording. */
  async texts(): Promise<Record<string, TranslatedText>> {
    const rows = await this.prisma.siteText.findMany();
    return Object.fromEntries(rows.filter((row) => isPageTextKey(row.key) && hasEnglish(row.value)).map((row) => [row.key, translated(row.value)]));
  }

  /** Published questions and answers, in the order of their topic; the page filters by `topic`. */
  async faq() {
    const rows = await this.prisma.faq.findMany({ where: { published: true }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] });
    return rows
      .filter((row) => hasEnglish(row.question) && hasEnglish(row.answer))
      .map((row) => ({ id: row.id, topic: topicOf(row.serviceKey), question: translated(row.question), answer: translated(row.answer) }));
  }

  /** Contact details, hours and social links (no payment accounts: those are not public). */
  async site() {
    const row = await this.prisma.siteSettings.findUnique({ where: { id: 'site' } });
    // Nothing saved yet: the same shape with empty values, and the website keeps its own built-in details for them.
    return {
      phones: (row?.phones as unknown as SitePhone[] | undefined) ?? [],
      emails: (row?.emails as unknown as SiteEmail[] | undefined) ?? [],
      address: hasLines(row?.address) ? row.address : null,
      mapUrl: row?.mapUrl ?? null,
      hours: hasEnglish(row?.hours) ? row.hours : null,
      socials: (row?.socials as unknown as Record<string, string> | undefined) ?? {},
      licenseNumber: row?.licenseNumber ?? null,
    };
  }
}
