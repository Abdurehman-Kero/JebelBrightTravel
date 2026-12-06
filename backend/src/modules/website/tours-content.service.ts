import { Injectable } from '@nestjs/common';
import type { TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { MediaService } from './media.service.js';
import { RevalidateService } from './revalidate.service.js';
import { fromTenths, jsonOrNull, newPackageSlug, optionalTranslation, photoOf, textOfLines, toLines, toTenths } from './tour-fields.js';
import { bad, missing } from './website-errors.js';
import type { tourCreateSchema, tourPlacesSchema, tourUpdateSchema } from './website.schemas.js';

const tourInclude = { media: { orderBy: { position: 'asc' }, take: 1, include: { media: true } }, _count: { select: { bookings: true } } } satisfies Prisma.PackageInclude;
type TourRow = Prisma.PackageGetPayload<{ include: typeof tourInclude }>;
type Update = z.output<typeof tourUpdateSchema>;

/** The columns a change writes, for the fields that were sent (the photo is a relation and is handled apart). */
function columns(input: Update) {
  const note = (value: TranslatedText | null | undefined) => (value === undefined ? undefined : jsonOrNull(value));
  return {
    ...(input.title ? { title: input.title as Prisma.InputJsonObject } : {}),
    ...(input.text ? { summary: input.text as Prisma.InputJsonObject } : {}),
    location: note(input.location),
    category: note(input.category),
    details: note(input.details),
    highlight: note(input.highlight),
    ...(input.includes !== undefined ? { inclusions: toLines(input.includes) as unknown as Prisma.InputJsonValue } : {}),
    theme: input.theme,
    lengthDays: input.days,
    nights: input.nights,
    ...(input.rating !== undefined ? { ratingTenths: toTenths(input.rating) } : {}),
    photoCredit: input.photoCredit === undefined ? undefined : input.photoCredit || null,
    focusX: input.focusX,
    focusY: input.focusY,
    featured: input.featured,
  };
}

/**
 * The tour packages inside Ethiopia (rows of `packages`, service "tour"), each with its own page on the website, and the list
 * of other places the tours page names. A new one is a draft; every change is written to the audit log and tells the public
 * website to refresh. Prices never appear here: they are internal.
 */
@Injectable()
export class ToursContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly revalidate: RevalidateService,
  ) {}

  private async audit(actor: StaffPrincipal, entity: string, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.${entity}.${action}`, entity, entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  private dto(row: TourRow) {
    return {
      id: row.id,
      title: row.title as unknown as TranslatedText,
      text: row.summary as unknown as TranslatedText,
      location: optionalTranslation(row.location),
      category: optionalTranslation(row.category),
      theme: row.theme,
      days: row.lengthDays,
      nights: row.nights,
      rating: fromTenths(row.ratingTenths),
      details: optionalTranslation(row.details),
      includes: textOfLines(row.inclusions),
      highlight: optionalTranslation(row.highlight),
      photo: photoOf(row.media[0]?.media),
      photoCredit: row.photoCredit,
      focusX: row.focusX,
      focusY: row.focusY,
      featured: row.featured,
      position: row.position,
      published: row.status === 'published',
      updatedAt: row.updatedAt,
    };
  }

  private async assertPhoto(id: string | null | undefined) {
    if (id && !(await this.prisma.mediaAsset.findUnique({ where: { id } }))) bad('unknown_image', 'Upload the photo first');
  }

  async list() {
    const rows = await this.prisma.package.findMany({ where: { serviceKey: 'tour' }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: tourInclude });
    return rows.map((row) => this.dto(row));
  }

  async create(actor: StaffPrincipal, input: z.output<typeof tourCreateSchema>) {
    await this.assertPhoto(input.photoId);
    const last = await this.prisma.package.aggregate({ where: { serviceKey: 'tour' }, _max: { position: true } });
    const row = await this.prisma.package.create({
      data: {
        ...columns(input),
        serviceKey: 'tour',
        slug: newPackageSlug('tour', input.title.en),
        title: input.title as Prisma.InputJsonObject,
        summary: input.text as Prisma.InputJsonObject,
        status: input.published ? 'published' : 'draft',
        publishedAt: input.published ? new Date() : null,
        position: (last._max.position ?? -1) + 1,
        ...(input.photoId ? { media: { create: { mediaId: input.photoId, position: 0 } } } : {}),
      },
      include: tourInclude,
    });
    await this.audit(actor, 'tour', row.id, 'created', { published: input.published });
    this.revalidate.notify('tours');
    return this.dto(row);
  }

  async update(actor: StaffPrincipal, id: string, input: Update) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'tour' }, include: tourInclude });
    if (!before) return missing('tour');
    const currentPhoto = before.media[0]?.mediaId ?? null;
    await this.assertPhoto(input.photoId);
    const photoChanged = input.photoId !== undefined && input.photoId !== currentPhoto;
    const row = await this.prisma.$transaction(async (tx) => {
      if (photoChanged) {
        await tx.packageMedia.deleteMany({ where: { packageId: id } });
        if (input.photoId) await tx.packageMedia.create({ data: { packageId: id, mediaId: input.photoId, position: 0 } });
      }
      return tx.package.update({
        where: { id },
        data: {
          ...columns(input),
          // A new photo does not carry the old photographer's name with it.
          ...(photoChanged && input.photoCredit === undefined ? { photoCredit: null } : {}),
          ...(input.published !== undefined ? { status: input.published ? 'published' : 'draft', ...(input.published && !before.publishedAt ? { publishedAt: new Date() } : {}) } : {}),
        },
        include: tourInclude,
      });
    });
    if (photoChanged) await this.media.removeIfUnused(currentPhoto);
    await this.audit(actor, 'tour', id, 'updated', { published: row.status === 'published' });
    this.revalidate.notify('tours');
    return this.dto(row);
  }

  async remove(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'tour' }, include: tourInclude });
    if (!before) return missing('tour');
    if (before._count.bookings > 0) bad('in_use', 'Bookings refer to it');
    await this.prisma.package.delete({ where: { id } });
    await this.media.removeIfUnused(before.media[0]?.mediaId);
    await this.audit(actor, 'tour', id, 'deleted');
    this.revalidate.notify('tours');
  }

  async reorder(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.package.updateMany({ where: { id, serviceKey: 'tour' }, data: { position } })));
    await this.audit(actor, 'tour', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('tours');
  }

  // ── The other places of the tours page ───────────────────────────────────────────────────────────────────────────
  async getPlaces() {
    const row = await this.prisma.siteSettings.findUnique({ where: { id: 'site' } });
    const places = Array.isArray(row?.tourPlaces) ? (row.tourPlaces as unknown[]).filter((place): place is string => typeof place === 'string') : [];
    return { places };
  }

  async savePlaces(actor: StaffPrincipal, input: z.output<typeof tourPlacesSchema>) {
    const seen = new Set<string>();
    const places = input.places.filter((place) => (seen.has(place.toLowerCase()) ? false : (seen.add(place.toLowerCase()), true)));
    await this.prisma.siteSettings.upsert({ where: { id: 'site' }, update: { tourPlaces: places }, create: { id: 'site', tourPlaces: places } });
    await this.audit(actor, 'tour_places', 'site', 'updated', { count: places.length });
    this.revalidate.notify('tours');
    return { places };
  }
}
