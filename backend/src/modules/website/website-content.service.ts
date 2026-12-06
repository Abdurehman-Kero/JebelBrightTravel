import { Injectable } from '@nestjs/common';
import type { TranslatedText, VideoLink, VideoShape } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { MediaService, type StoredImage } from './media.service.js';
import { RevalidateService } from './revalidate.service.js';
import { defaultShape, sameVideo, videoDto } from './video-fields.js';
import { VideoLinksService } from './video-links.service.js';
import { bad, missing } from './website-errors.js';
import type {
  galleryCreateSchema,
  galleryUpdateSchema,
  offerCreateSchema,
  offerUpdateSchema,
  siteSchema,
  storyCreateSchema,
  storyUpdateSchema,
  videoCreateSchema,
  videoUpdateSchema,
} from './website.schemas.js';

type Create<T extends z.ZodType> = z.output<T>;
type Update<T extends z.ZodType> = z.output<T>;

/** A picture as the Staff Portal needs it: the id to refer to it and the key that builds its address (`/api/public/media/<key>`). */
export type AdminImage = StoredImage;
type MediaRow = { id: string; fileKey: string; width: number | null; height: number | null };
const image = (asset: MediaRow | null): AdminImage | null => (asset ? { id: asset.id, key: asset.fileKey, width: asset.width ?? 0, height: asset.height ?? 0 } : null);
/** A translated text for a column that may be empty: `null` must be written as the database null, not the word. */
const json = (value: TranslatedText | null) => (value ? (value as Prisma.InputJsonObject) : Prisma.JsonNull);

/** The contact details as the reference data defines them: phones say where they can be reached, emails have a label, the address is lines. */
export type SitePhone = { display: string; tel: string; whatsapp: boolean; telegram: boolean };
export type SiteEmail = { label: string; address: string };
export type SiteAddress = { lines: string[]; city?: string; country?: string };
export const hasLines = (value: unknown): value is SiteAddress => Array.isArray((value as { lines?: unknown } | null)?.lines) && (value as SiteAddress).lines.length > 0;

/**
 * The website's content as the Staff Portal edits it: gallery photos, trip videos, traveler stories, announcement posters
 * and the contact details. Everything a person adds starts as a draft; publishing it (and every other change) tells the public
 * website to refresh the pages that show it. Each change is written to the audit log.
 */
@Injectable()
export class WebsiteContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly revalidate: RevalidateService,
    private readonly links: VideoLinksService,
  ) {}

  /**
   * The cover of a video that was just added or whose address changed. The cover of a YouTube or TikTok video is fetched once and
   * saved in our storage (best effort); other websites give none, so staff add one (and also when a lookup fails).
   */
  private async coverOf(link: VideoLink, shape: VideoShape): Promise<string | null> {
    if (link.provider === 'youtube' && link.id) return (await this.media.saveYoutubeCover(link.id, shape))?.id ?? null;
    if (link.provider === 'tiktok') return (await this.media.saveTikTokCover(link))?.id ?? null;
    return null;
  }

  /**
   * A cover for a saved YouTube or TikTok video that has none, or null: a video whose cover was never fetched (it was added before covers
   * were fetched, or the lookup failed that time) gets another try when it is saved again. Other links and videos with a cover are left alone.
   */
  private async missingCover(coverId: string | null, provider: VideoLink['provider'] | null, id: string | null, url: string | null, shape: VideoShape): Promise<string | null> {
    if (coverId !== null || url === null || (provider !== 'youtube' && provider !== 'tiktok')) return null;
    return this.coverOf({ provider, id, url }, shape);
  }

  /**
   * A cover for a video that is saved again with the same address, or undefined to keep what it has. A YouTube video that staff now
   * say is upright gets YouTube's upright picture in place of a wide one (which has filled sides); an upright cover is kept. Otherwise
   * a video without a cover gets another try, when its address was sent along.
   */
  private async coverForSameVideo(saved: { coverId: string | null; provider: VideoLink['provider'] | null; id: string | null; url: string | null; shape: VideoShape }, shape: VideoShape, addressSent: boolean): Promise<string | undefined> {
    if (saved.shape === 'wide' && shape === 'phone' && saved.provider === 'youtube' && saved.id && !(await this.isUpright(saved.coverId))) {
      const upright = await this.media.saveYoutubeCover(saved.id, 'phone', { uprightOnly: true });
      if (upright) return upright.id;
    }
    return addressSent ? ((await this.missingCover(saved.coverId, saved.provider, saved.id, saved.url, shape)) ?? undefined) : undefined;
  }

  private async isUpright(pictureId: string | null): Promise<boolean> {
    if (pictureId === null) return false;
    const picture = await this.prisma.mediaAsset.findUnique({ where: { id: pictureId }, select: { width: true, height: true } });
    return (picture?.height ?? 0) > (picture?.width ?? 0);
  }

  /** The "Get the cover" button: fetches the cover of a saved video again, for the ones that have none. */
  private async freshCover(provider: VideoLink['provider'] | null, id: string | null, url: string | null, shape: VideoShape): Promise<string> {
    if (url === null || (provider !== 'youtube' && provider !== 'tiktok')) bad('no_cover_source', 'Only a YouTube or TikTok video can get its cover by itself');
    const coverId = await this.coverOf({ provider: provider!, id, url: url! }, shape);
    if (!coverId) bad('cover_unavailable', 'The cover could not be fetched: choose a picture instead');
    return coverId!;
  }

  private async audit(actor: StaffPrincipal, entity: string, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.${entity}.${action}`, entity, entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  // ── Gallery ───────────────────────────────────────────────────────────────────────────────────────────────────────
  private galleryDto(row: Prisma.GalleryItemGetPayload<{ include: { media: true } }>) {
    return {
      id: row.id,
      image: image(row.media)!,
      category: row.category,
      serviceKey: row.serviceKey,
      focusX: row.focusX,
      focusY: row.focusY,
      caption: row.caption as unknown as TranslatedText,
      featured: row.featured,
      position: row.position,
      published: row.published,
      updatedAt: row.updatedAt,
    };
  }

  async listGallery() {
    const rows = await this.prisma.galleryItem.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { media: true } });
    return rows.map((row) => this.galleryDto(row));
  }

  async createGallery(actor: StaffPrincipal, input: Create<typeof galleryCreateSchema>) {
    if (!(await this.prisma.mediaAsset.findUnique({ where: { id: input.mediaId } }))) bad('unknown_image', 'Upload the photo first');
    const last = await this.prisma.galleryItem.aggregate({ _max: { position: true } });
    const row = await this.prisma.galleryItem.create({
      data: { ...input, caption: input.caption as Prisma.InputJsonObject, position: (last._max.position ?? -1) + 1 },
      include: { media: true },
    });
    await this.audit(actor, 'gallery', row.id, 'created', { published: row.published });
    this.revalidate.notify('gallery');
    return this.galleryDto(row);
  }

  async updateGallery(actor: StaffPrincipal, id: string, input: Update<typeof galleryUpdateSchema>) {
    const before = await this.prisma.galleryItem.findUnique({ where: { id } });
    if (!before) return missing('gallery photo');
    if (input.mediaId && !(await this.prisma.mediaAsset.findUnique({ where: { id: input.mediaId } }))) bad('unknown_image', 'Upload the photo first');
    const row = await this.prisma.galleryItem.update({ where: { id }, data: { ...input, ...(input.caption ? { caption: input.caption as Prisma.InputJsonObject } : {}) }, include: { media: true } });
    if (input.mediaId && input.mediaId !== before.mediaId) await this.media.removeIfUnused(before.mediaId);
    await this.audit(actor, 'gallery', id, 'updated', { published: row.published });
    this.revalidate.notify('gallery');
    return this.galleryDto(row);
  }

  async removeGallery(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.galleryItem.findUnique({ where: { id } });
    if (!before) return missing('gallery photo');
    await this.prisma.galleryItem.delete({ where: { id } });
    await this.media.removeIfUnused(before.mediaId);
    await this.audit(actor, 'gallery', id, 'deleted');
    this.revalidate.notify('gallery');
  }

  async reorderGallery(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.galleryItem.updateMany({ where: { id }, data: { position } })));
    await this.audit(actor, 'gallery', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('gallery');
  }

  // ── Trip videos ───────────────────────────────────────────────────────────────────────────────────────────────────
  private videoDto(row: Prisma.VideoGetPayload<{ include: { cover: true } }>) {
    return {
      id: row.id,
      video: videoDto(row.provider, row.externalId, row.url, row.shape)!,
      category: row.category,
      duration: row.duration,
      title: row.title as unknown as TranslatedText,
      cover: image(row.cover),
      position: row.position,
      published: row.published,
      updatedAt: row.updatedAt,
    };
  }

  async listVideos() {
    const rows = await this.prisma.video.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { cover: true } });
    return rows.map((row) => this.videoDto(row));
  }

  async createVideo(actor: StaffPrincipal, input: Create<typeof videoCreateSchema>) {
    await this.assertImage(input.coverId);
    const link = await this.links.resolve(input.link);
    const shape = input.shape ?? defaultShape(link);
    const coverId = input.coverId ?? (await this.coverOf(link, shape));
    const last = await this.prisma.video.aggregate({ _max: { position: true } });
    const row = await this.prisma.video.create({
      data: {
        provider: link.provider,
        externalId: link.id,
        url: link.url,
        shape,
        category: input.category,
        duration: input.duration,
        title: input.title as Prisma.InputJsonObject,
        coverId,
        published: input.published,
        position: (last._max.position ?? -1) + 1,
      },
      include: { cover: true },
    });
    await this.audit(actor, 'video', row.id, 'created', { provider: row.provider, published: row.published });
    this.revalidate.notify('videos');
    return this.videoDto(row);
  }

  async updateVideo(actor: StaffPrincipal, id: string, input: Update<typeof videoUpdateSchema>) {
    const before = await this.prisma.video.findUnique({ where: { id } });
    if (!before) return missing('video');
    await this.assertImage(input.coverId);
    const link = input.link ? await this.links.resolve(input.link) : undefined;
    const changed = link !== undefined && !sameVideo({ provider: before.provider, id: before.externalId, url: before.url }, link);
    // A new address without a chosen cover: the old cover belonged to the old video, so the video gets its own cover (YouTube, TikTok) or none.
    // Saving the same video again (the form sends its address back) tries once more to get a cover it does not have yet.
    const shape = input.shape ?? before.shape;
    const saved = { coverId: before.coverId, provider: before.provider, id: before.externalId, url: before.url, shape: before.shape };
    const coverId = input.coverId !== undefined ? input.coverId : changed ? await this.coverOf(link!, shape) : await this.coverForSameVideo(saved, shape, link !== undefined);
    const row = await this.prisma.video.update({
      where: { id },
      data: {
        ...(changed ? { provider: link!.provider, externalId: link!.id, url: link!.url } : {}),
        shape,
        ...(input.category ? { category: input.category } : {}),
        ...(input.duration !== undefined ? { duration: input.duration } : {}),
        ...(input.title ? { title: input.title as Prisma.InputJsonObject } : {}),
        ...(coverId !== undefined ? { coverId } : {}),
        ...(input.published !== undefined ? { published: input.published } : {}),
      },
      include: { cover: true },
    });
    if (coverId !== undefined && before.coverId && before.coverId !== coverId) await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'video', id, 'updated', { published: row.published });
    this.revalidate.notify('videos');
    return this.videoDto(row);
  }

  async fetchVideoCover(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.video.findUnique({ where: { id } });
    if (!before) return missing('video');
    const coverId = await this.freshCover(before.provider, before.externalId, before.url, before.shape);
    const row = await this.prisma.video.update({ where: { id }, data: { coverId }, include: { cover: true } });
    if (before.coverId && before.coverId !== coverId) await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'video', id, 'cover_fetched', { provider: row.provider });
    this.revalidate.notify('videos');
    return this.videoDto(row);
  }

  async removeVideo(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.video.findUnique({ where: { id } });
    if (!before) return missing('video');
    await this.prisma.video.delete({ where: { id } });
    await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'video', id, 'deleted');
    this.revalidate.notify('videos');
  }

  async reorderVideos(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.video.updateMany({ where: { id }, data: { position } })));
    await this.audit(actor, 'video', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('videos');
  }

  // ── Traveler stories ──────────────────────────────────────────────────────────────────────────────────────────────
  private storyDto(row: Prisma.TestimonialGetPayload<{ include: { cover: true } }>) {
    return {
      id: row.id,
      name: row.name,
      serviceKey: row.serviceKey,
      text: row.text as unknown as TranslatedText,
      detail: (row.detail as unknown as TranslatedText | null) ?? null,
      video: videoDto(row.videoProvider, row.videoId, row.videoUrl, row.videoShape),
      duration: row.duration,
      cover: image(row.cover),
      consentGiven: row.consentGiven,
      position: row.position,
      published: row.published,
      updatedAt: row.updatedAt,
    };
  }

  async listStories() {
    const rows = await this.prisma.testimonial.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { cover: true } });
    return rows.map((row) => this.storyDto(row));
  }

  async createStory(actor: StaffPrincipal, input: Create<typeof storyCreateSchema>) {
    if (input.published && !input.consentGiven) bad('needs_consent', 'A story is published only with the traveler\'s consent');
    await this.assertImage(input.coverId);
    const link = input.link ? await this.links.resolve(input.link) : null;
    const shape = input.shape ?? defaultShape(link);
    const coverId = input.coverId ?? (link ? await this.coverOf(link, shape) : null);
    const last = await this.prisma.testimonial.aggregate({ _max: { position: true } });
    const row = await this.prisma.testimonial.create({
      data: {
        name: input.name,
        serviceKey: input.serviceKey,
        text: input.text as Prisma.InputJsonObject,
        detail: json(input.detail),
        videoProvider: link?.provider ?? null,
        videoId: link?.id ?? null,
        videoUrl: link?.url ?? null,
        videoShape: shape,
        duration: input.duration,
        coverId,
        consentGiven: input.consentGiven,
        published: input.published,
        position: (last._max.position ?? -1) + 1,
      },
      include: { cover: true },
    });
    await this.audit(actor, 'story', row.id, 'created', { published: row.published });
    this.revalidate.notify('stories');
    return this.storyDto(row);
  }

  async updateStory(actor: StaffPrincipal, id: string, input: Update<typeof storyUpdateSchema>) {
    const before = await this.prisma.testimonial.findUnique({ where: { id } });
    if (!before) return missing('story');
    if ((input.published ?? before.published) && !(input.consentGiven ?? before.consentGiven)) bad('needs_consent', 'A story is published only with the traveler\'s consent');
    await this.assertImage(input.coverId);
    const link = input.link ? await this.links.resolve(input.link) : input.link; // a video, no video (null) or unchanged (undefined)
    const changed = link !== undefined && !sameVideo({ provider: before.videoProvider, id: before.videoId, url: before.videoUrl }, link);
    // A different video without a chosen cover gets its own cover (YouTube, TikTok) or none; taking the video away leaves the cover alone.
    const shape = input.shape ?? before.videoShape;
    const saved = { coverId: before.coverId, provider: before.videoProvider, id: before.videoId, url: before.videoUrl, shape: before.videoShape };
    const coverId = input.coverId !== undefined ? input.coverId : changed ? (link ? await this.coverOf(link, shape) : undefined) : link === null ? undefined : await this.coverForSameVideo(saved, shape, link !== undefined);
    const row = await this.prisma.testimonial.update({
      where: { id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.serviceKey !== undefined ? { serviceKey: input.serviceKey } : {}),
        ...(input.text ? { text: input.text as Prisma.InputJsonObject } : {}),
        ...(input.detail !== undefined ? { detail: json(input.detail) } : {}),
        ...(changed ? { videoProvider: link?.provider ?? null, videoId: link?.id ?? null, videoUrl: link?.url ?? null } : {}),
        ...(input.duration !== undefined ? { duration: input.duration } : {}),
        videoShape: shape,
        ...(coverId !== undefined ? { coverId } : {}),
        ...(input.consentGiven !== undefined ? { consentGiven: input.consentGiven } : {}),
        ...(input.published !== undefined ? { published: input.published } : {}),
      },
      include: { cover: true },
    });
    if (coverId !== undefined && before.coverId && before.coverId !== coverId) await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'story', id, 'updated', { published: row.published });
    this.revalidate.notify('stories');
    return this.storyDto(row);
  }

  async fetchStoryCover(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.testimonial.findUnique({ where: { id } });
    if (!before) return missing('story');
    const coverId = await this.freshCover(before.videoProvider, before.videoId, before.videoUrl, before.videoShape);
    const row = await this.prisma.testimonial.update({ where: { id }, data: { coverId }, include: { cover: true } });
    if (before.coverId && before.coverId !== coverId) await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'story', id, 'cover_fetched', { provider: row.videoProvider });
    this.revalidate.notify('stories');
    return this.storyDto(row);
  }

  async removeStory(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.testimonial.findUnique({ where: { id } });
    if (!before) return missing('story');
    await this.prisma.testimonial.delete({ where: { id } });
    await this.media.removeIfUnused(before.coverId);
    await this.audit(actor, 'story', id, 'deleted');
    this.revalidate.notify('stories');
  }

  async reorderStories(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.testimonial.updateMany({ where: { id }, data: { position } })));
    await this.audit(actor, 'story', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('stories');
  }

  // ── Announcement posters ──────────────────────────────────────────────────────────────────────────────────────────
  private offerDto(row: Prisma.OfferGetPayload<{ include: { image: true } }>) {
    return {
      id: row.id,
      title: row.title as unknown as TranslatedText,
      text: (row.text as unknown as TranslatedText | null) ?? null,
      serviceKey: row.serviceKey,
      image: image(row.image),
      linkUrl: row.linkUrl,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      status: row.status,
      updatedAt: row.updatedAt,
    };
  }

  async listOffers() {
    const rows = await this.prisma.offer.findMany({ orderBy: [{ startsAt: 'desc' }, { createdAt: 'desc' }], include: { image: true } });
    return rows.map((row) => this.offerDto(row));
  }

  async createOffer(actor: StaffPrincipal, input: Create<typeof offerCreateSchema>) {
    if (input.status === 'published' && !input.imageId) bad('needs_image', 'Add the poster picture before publishing');
    await this.assertImage(input.imageId);
    const row = await this.prisma.offer.create({
      data: { ...input, title: input.title as Prisma.InputJsonObject, text: input.text ? (input.text as Prisma.InputJsonObject) : {} },
      include: { image: true },
    });
    await this.audit(actor, 'offer', row.id, 'created', { status: row.status });
    this.revalidate.notify('offers');
    return this.offerDto(row);
  }

  async updateOffer(actor: StaffPrincipal, id: string, input: Update<typeof offerUpdateSchema>) {
    const before = await this.prisma.offer.findUnique({ where: { id } });
    if (!before) return missing('announcement');
    const status = input.status ?? before.status;
    const imageId = input.imageId !== undefined ? input.imageId : before.imageId;
    if (status === 'published' && !imageId) bad('needs_image', 'Add the poster picture before publishing');
    const startsAt = input.startsAt ?? before.startsAt;
    const endsAt = input.endsAt ?? before.endsAt;
    if (endsAt < startsAt) bad('invalid_dates', 'The end date is before the start date');
    await this.assertImage(input.imageId);
    const row = await this.prisma.offer.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title as Prisma.InputJsonObject } : {}),
        ...(input.text !== undefined ? { text: input.text ? (input.text as Prisma.InputJsonObject) : {} } : {}),
        ...(input.serviceKey !== undefined ? { serviceKey: input.serviceKey } : {}),
        ...(input.imageId !== undefined ? { imageId: input.imageId } : {}),
        ...(input.linkUrl !== undefined ? { linkUrl: input.linkUrl } : {}),
        startsAt,
        endsAt,
        status,
      },
      include: { image: true },
    });
    if (input.imageId !== undefined && before.imageId && before.imageId !== input.imageId) await this.media.removeIfUnused(before.imageId);
    await this.audit(actor, 'offer', id, 'updated', { status });
    this.revalidate.notify('offers');
    return this.offerDto(row);
  }

  async removeOffer(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.offer.findUnique({ where: { id } });
    if (!before) return missing('announcement');
    await this.prisma.offer.delete({ where: { id } });
    await this.media.removeIfUnused(before.imageId);
    await this.audit(actor, 'offer', id, 'deleted');
    this.revalidate.notify('offers');
  }

  private async assertImage(id: string | null | undefined) {
    if (id && !(await this.prisma.mediaAsset.findUnique({ where: { id } }))) bad('unknown_image', 'Upload the picture first');
  }

  // ── Contact details, hours, social links ──────────────────────────────────────────────────────────────────────────
  async getSite() {
    const row = await this.prisma.siteSettings.findUnique({ where: { id: 'site' } });
    return {
      phones: (row?.phones as unknown as SitePhone[] | undefined) ?? [],
      emails: (row?.emails as unknown as SiteEmail[] | undefined) ?? [],
      address: hasLines(row?.address) ? row.address : null,
      mapUrl: row?.mapUrl ?? null,
      hours: (row?.hours as unknown as TranslatedText | undefined)?.en ? (row!.hours as unknown as TranslatedText) : null,
      socials: (row?.socials as unknown as Record<string, string> | undefined) ?? {},
      licenseNumber: row?.licenseNumber ?? null,
      updatedAt: row?.updatedAt ?? null,
    };
  }

  async saveSite(actor: StaffPrincipal, input: z.output<typeof siteSchema>) {
    const data = {
      phones: input.phones as Prisma.InputJsonArray,
      emails: input.emails as Prisma.InputJsonArray,
      address: (input.address && input.address.lines.length > 0 ? input.address : {}) as Prisma.InputJsonObject,
      mapUrl: input.mapUrl,
      hours: (input.hours ?? {}) as Prisma.InputJsonObject,
      socials: input.socials as Prisma.InputJsonObject,
      licenseNumber: input.licenseNumber,
    };
    await this.prisma.siteSettings.upsert({ where: { id: 'site' }, update: data, create: { id: 'site', ...data } });
    await this.audit(actor, 'site', 'site', 'updated');
    this.revalidate.notify('site');
    return this.getSite();
  }
}
