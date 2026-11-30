import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { MediaService, type StoredImage } from './media.service.js';
import { RevalidateService } from './revalidate.service.js';
import { bad, missing } from './website-errors.js';
import type { levelCreateSchema, levelUpdateSchema, tourCreateSchema, tourPlacesSchema, tourUpdateSchema } from './website.schemas.js';

/** The address-like name a new package gets: readable, and never the same twice. */
const slugOf = (prefix: string, title: string) => `${prefix}-${title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item'}-${randomBytes(3).toString('hex')}`;
const photoOf = (asset: { id: string; fileKey: string; width: number | null; height: number | null } | null | undefined): StoredImage | null =>
  asset ? { id: asset.id, key: asset.fileKey, width: asset.width ?? 0, height: asset.height ?? 0 } : null;

const levelInclude = { _count: { select: { departures: true, bookings: true } } } satisfies Prisma.PackageInclude;
const tourInclude = { media: { orderBy: { position: 'asc' }, take: 1, include: { media: true } }, _count: { select: { bookings: true } } } satisfies Prisma.PackageInclude;

/**
 * The website's Umrah levels (Economy, Standard, Ramadan...: the package every Umrah departure belongs to) and its tours inside
 * Ethiopia (a card with a photo), both rows of `packages`, plus the list of other places the tours page names. A new one is a draft;
 * every change is written to the audit log and tells the public website to refresh. Prices never appear here: they are internal.
 */
@Injectable()
export class PackagesContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly revalidate: RevalidateService,
  ) {}

  private async audit(actor: StaffPrincipal, entity: string, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.${entity}.${action}`, entity, entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  private async nextPosition(serviceKey: 'umrah' | 'tour'): Promise<number> {
    const last = await this.prisma.package.aggregate({ where: { serviceKey }, _max: { position: true } });
    return (last._max.position ?? -1) + 1;
  }

  // ── Umrah levels ──────────────────────────────────────────────────────────────────────────────────────────────────
  private levelDto(row: Prisma.PackageGetPayload<{ include: typeof levelInclude }>) {
    return { id: row.id, title: row.title as unknown as TranslatedText, published: row.status === 'published', position: row.position, departureCount: row._count.departures, updatedAt: row.updatedAt };
  }

  async listLevels() {
    const rows = await this.prisma.package.findMany({ where: { serviceKey: 'umrah' }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: levelInclude });
    return rows.map((row) => this.levelDto(row));
  }

  async createLevel(actor: StaffPrincipal, input: z.output<typeof levelCreateSchema>) {
    const row = await this.prisma.package.create({
      data: {
        serviceKey: 'umrah',
        slug: slugOf('umrah', input.title.en),
        title: input.title as Prisma.InputJsonObject,
        summary: input.title as Prisma.InputJsonObject, // a level has no text of its own: the column needs something
        status: input.published ? 'published' : 'draft',
        publishedAt: input.published ? new Date() : null,
        position: await this.nextPosition('umrah'),
      },
      include: levelInclude,
    });
    await this.audit(actor, 'level', row.id, 'created', { published: input.published });
    this.revalidate.notify('departures');
    return this.levelDto(row);
  }

  async updateLevel(actor: StaffPrincipal, id: string, input: z.output<typeof levelUpdateSchema>) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'umrah' } });
    if (!before) return missing('level');
    const row = await this.prisma.package.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title as Prisma.InputJsonObject, summary: input.title as Prisma.InputJsonObject } : {}),
        ...(input.published !== undefined ? { status: input.published ? 'published' : 'draft', ...(input.published && !before.publishedAt ? { publishedAt: new Date() } : {}) } : {}),
      },
      include: levelInclude,
    });
    await this.audit(actor, 'level', id, 'updated', { published: row.status === 'published' });
    this.revalidate.notify('departures');
    return this.levelDto(row);
  }

  async removeLevel(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'umrah' }, include: levelInclude });
    if (!before) return missing('level');
    if (before._count.departures > 0) bad('has_departures', 'Delete or move its departures first');
    if (before._count.bookings > 0) bad('in_use', 'Bookings refer to it');
    await this.prisma.package.delete({ where: { id } });
    await this.audit(actor, 'level', id, 'deleted');
    this.revalidate.notify('departures');
  }

  async reorderLevels(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.package.updateMany({ where: { id, serviceKey: 'umrah' }, data: { position } })));
    await this.audit(actor, 'level', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('departures');
  }

  // ── Tours ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  private tourDto(row: Prisma.PackageGetPayload<{ include: typeof tourInclude }>) {
    return {
      id: row.id,
      title: row.title as unknown as TranslatedText,
      text: row.summary as unknown as TranslatedText,
      days: row.lengthDays,
      photo: photoOf(row.media[0]?.media),
      focusX: row.focusX,
      focusY: row.focusY,
      position: row.position,
      published: row.status === 'published',
      updatedAt: row.updatedAt,
    };
  }

  private async assertPhoto(id: string | null | undefined) {
    if (id && !(await this.prisma.mediaAsset.findUnique({ where: { id } }))) bad('unknown_image', 'Upload the photo first');
  }

  async listTours() {
    const rows = await this.prisma.package.findMany({ where: { serviceKey: 'tour' }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: tourInclude });
    return rows.map((row) => this.tourDto(row));
  }

  async createTour(actor: StaffPrincipal, input: z.output<typeof tourCreateSchema>) {
    if (input.published && !input.photoId) bad('needs_photo', 'Add the photo before showing the tour');
    await this.assertPhoto(input.photoId);
    const row = await this.prisma.package.create({
      data: {
        serviceKey: 'tour',
        slug: slugOf('tour', input.title.en),
        title: input.title as Prisma.InputJsonObject,
        summary: input.text as Prisma.InputJsonObject,
        lengthDays: input.days,
        focusX: input.focusX,
        focusY: input.focusY,
        status: input.published ? 'published' : 'draft',
        publishedAt: input.published ? new Date() : null,
        position: await this.nextPosition('tour'),
        ...(input.photoId ? { media: { create: { mediaId: input.photoId, position: 0 } } } : {}),
      },
      include: tourInclude,
    });
    await this.audit(actor, 'tour', row.id, 'created', { published: input.published });
    this.revalidate.notify('tours');
    return this.tourDto(row);
  }

  async updateTour(actor: StaffPrincipal, id: string, input: z.output<typeof tourUpdateSchema>) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'tour' }, include: tourInclude });
    if (!before) return missing('tour');
    const currentPhoto = before.media[0]?.mediaId ?? null;
    const photoId = input.photoId !== undefined ? input.photoId : currentPhoto;
    const published = input.published ?? before.status === 'published';
    if (published && !photoId) bad('needs_photo', 'Add the photo before showing the tour');
    await this.assertPhoto(input.photoId);
    const photoChanged = input.photoId !== undefined && input.photoId !== currentPhoto;
    const row = await this.prisma.$transaction(async (tx) => {
      if (photoChanged) {
        await tx.packageMedia.deleteMany({ where: { packageId: id } });
        if (photoId) await tx.packageMedia.create({ data: { packageId: id, mediaId: photoId, position: 0 } });
      }
      return tx.package.update({
        where: { id },
        data: {
          ...(input.title ? { title: input.title as Prisma.InputJsonObject } : {}),
          ...(input.text ? { summary: input.text as Prisma.InputJsonObject } : {}),
          ...(input.days !== undefined ? { lengthDays: input.days } : {}),
          ...(input.focusX !== undefined ? { focusX: input.focusX } : {}),
          ...(input.focusY !== undefined ? { focusY: input.focusY } : {}),
          ...(input.published !== undefined ? { status: input.published ? 'published' : 'draft', ...(input.published && !before.publishedAt ? { publishedAt: new Date() } : {}) } : {}),
        },
        include: tourInclude,
      });
    });
    if (photoChanged) await this.media.removeIfUnused(currentPhoto);
    await this.audit(actor, 'tour', id, 'updated', { published });
    this.revalidate.notify('tours');
    return this.tourDto(row);
  }

  async removeTour(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'tour' }, include: tourInclude });
    if (!before) return missing('tour');
    if (before._count.bookings > 0) bad('in_use', 'Bookings refer to it');
    await this.prisma.package.delete({ where: { id } });
    await this.media.removeIfUnused(before.media[0]?.mediaId);
    await this.audit(actor, 'tour', id, 'deleted');
    this.revalidate.notify('tours');
  }

  async reorderTours(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.package.updateMany({ where: { id, serviceKey: 'tour' }, data: { position } })));
    await this.audit(actor, 'tour', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('tours');
  }

  // ── The other places of the tours page ───────────────────────────────────────────────────────────────────────────
  async getTourPlaces() {
    const row = await this.prisma.siteSettings.findUnique({ where: { id: 'site' } });
    const places = Array.isArray(row?.tourPlaces) ? (row.tourPlaces as unknown[]).filter((place): place is string => typeof place === 'string') : [];
    return { places };
  }

  async saveTourPlaces(actor: StaffPrincipal, input: z.output<typeof tourPlacesSchema>) {
    const seen = new Set<string>();
    const places = input.places.filter((place) => (seen.has(place.toLowerCase()) ? false : (seen.add(place.toLowerCase()), true)));
    await this.prisma.siteSettings.upsert({ where: { id: 'site' }, update: { tourPlaces: places }, create: { id: 'site', tourPlaces: places } });
    await this.audit(actor, 'tour_places', 'site', 'updated', { count: places.length });
    this.revalidate.notify('tours');
    return { places };
  }
}
