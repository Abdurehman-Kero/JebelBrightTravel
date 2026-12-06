import { createHash } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';
import type { VideoLink, VideoShape } from '@jebel/shared';
import sharp, { type OutputInfo } from 'sharp';
import { PrismaService } from '../../database/prisma.service.js';
import { COVER_USER_AGENT, fetchTikTokPage, tiktokCoverAddresses } from './tiktok-cover.js';

/** The biggest file the Staff Portal may upload. A phone photo is 3 to 8 MB; the stored copy is much smaller. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
/** Photos are stored at most this wide (the speed rules of the website: "source photos at most about 2000 px wide"). */
export const MAX_WIDTH = 2000;
const CACHE_CONTROL = 'public, max-age=31536000, immutable';
/** What `sharp` calls the formats we accept: JPEG, PNG, WebP and AVIF ("heif"). Nothing animated, nothing that is not a picture. */
const ACCEPTED_FORMATS = new Set(['jpeg', 'png', 'webp', 'heif']);

export interface StoredImage {
  id: string;
  /** The object key: `<hash>.webp`. The website shows it at `/media/<key>`, the Staff Portal at `/api/public/media/<key>`. */
  key: string;
  width: number;
  height: number;
}

/**
 * Pictures that staff upload to the website. Every upload is checked from its bytes (not its name), turned upright, stripped of
 * its metadata (a phone photo carries the GPS position of where it was taken), made at most 2000 px wide and saved as WebP
 * under a name made from its content: the same picture twice is one file, and a file never changes, so it can be cached forever.
 */
@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('photos') private readonly disk: StorageDisk,
  ) {}

  async save(input: Buffer): Promise<StoredImage> {
    const meta = await sharp(input)
      .metadata()
      .catch(() => null);
    if (!meta?.format || !ACCEPTED_FORMATS.has(meta.format)) {
      throw new BadRequestException({ statusCode: 400, error: 'unsupported_image', message: 'Upload a JPEG, PNG, WebP or AVIF picture' });
    }

    let processed: { data: Buffer; info: OutputInfo };
    try {
      processed = await sharp(input, { failOn: 'error', limitInputPixels: 100_000_000 })
        .rotate() // turns the picture upright from its orientation tag; the tags themselves are dropped
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException({ statusCode: 400, error: 'unreadable_image', message: 'This picture could not be read. Try another file' });
    }

    const key = `${createHash('sha256').update(processed.data).digest('hex').slice(0, 24)}.webp`;
    await this.disk.put(key, processed.data, { contentType: 'image/webp', cacheControl: CACHE_CONTROL });
    const asset = await this.prisma.mediaAsset.upsert({
      where: { fileKey: key },
      update: {},
      create: { fileKey: key, mimeType: 'image/webp', width: processed.info.width, height: processed.info.height, sizeBytes: processed.info.size },
    });
    return { id: asset.id, key, width: processed.info.width, height: processed.info.height };
  }

  /**
   * The cover picture of a YouTube video, saved once into our own storage (the website never asks YouTube for a picture, so
   * a cover cannot break when YouTube changes). Best effort: null when YouTube does not answer or has no picture.
   */
  async saveYoutubeCover(youtubeId: string, shape: VideoShape = 'wide', { uprightOnly = false } = {}): Promise<StoredImage | null> {
    // `oardefault` is the picture in the video's own shape, which YouTube has for upright videos.
    const wide = ['maxresdefault', 'hqdefault'];
    for (const name of uprightOnly ? ['oardefault'] : shape === 'phone' ? ['oardefault', ...wide] : wide) {
      try {
        const response = await fetch(`https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/${name}.jpg`, { signal: AbortSignal.timeout(8000) });
        if (!response.ok || !(response.headers.get('content-type') ?? '').startsWith('image/')) continue;
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length > 3 * 1024 * 1024) continue;
        return await this.save(bytes);
      } catch (error) {
        this.logger.warn(`No cover for YouTube video ${youtubeId} (${name}): ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    return null;
  }

  /**
   * The cover picture of a TikTok video, saved once into our own storage like a YouTube cover. TikTok has no picture service: the cover's
   * address is read from the data of the video's public page (see `tiktok-cover.ts`) and downloaded from TikTok's own picture servers.
   * Best effort: null when TikTok does not answer, the page has no cover for this video, or the picture cannot be used.
   */
  async saveTikTokCover(link: VideoLink): Promise<StoredImage | null> {
    if (link.provider !== 'tiktok' || !link.id) return null;
    try {
      const page = await fetchTikTokPage(link.url);
      for (const address of page ? tiktokCoverAddresses(page, link.id) : []) {
        try {
          // No redirects: the address was checked to be on TikTok's picture servers and must stay there.
          const response = await fetch(address, { redirect: 'error', headers: { 'user-agent': COVER_USER_AGENT }, signal: AbortSignal.timeout(10_000) });
          if (!response.ok || !(response.headers.get('content-type') ?? '').startsWith('image/')) continue;
          const bytes = Buffer.from(await response.arrayBuffer());
          if (bytes.length > 3 * 1024 * 1024) continue;
          return await this.save(bytes);
        } catch (error) {
          this.logger.warn(`No cover for TikTok video ${link.id}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    } catch (error) {
      this.logger.warn(`Could not read the TikTok page of video ${link.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
    return null;
  }

  /** Streams a stored picture to a visitor. Throws when it is not there. */
  open(key: string) {
    return this.disk.get(key);
  }

  /** Forgets a picture when nothing uses it any more (after a replacement or a delete). */
  async removeIfUnused(mediaId: string | null | undefined): Promise<void> {
    if (!mediaId) return;
    const asset = await this.prisma.mediaAsset.findUnique({
      where: { id: mediaId },
      include: { _count: { select: { gallery: true, videos: true, testimonials: true, offers: true, packages: true } } },
    });
    if (!asset || Object.values(asset._count).some((count) => count > 0)) return;
    await this.prisma.mediaAsset.delete({ where: { id: mediaId } });
    await this.disk.delete(asset.fileKey).catch((error: unknown) => {
      if (!(error instanceof StorageFileNotFoundError)) this.logger.warn(`Could not delete ${asset.fileKey}: ${error instanceof Error ? error.message : String(error)}`);
    });
  }
}
