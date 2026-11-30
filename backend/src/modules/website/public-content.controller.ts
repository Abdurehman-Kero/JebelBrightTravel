import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { StorageFileNotFoundError } from '@nestjs/storage';
import { Readable } from 'node:stream';
import { z } from 'zod';
import { PublicCache } from '../../common/public-cache.js';
import { MediaService } from './media.service.js';
import { PublicContentService } from './public-content.service.js';

/** Content changes show up on the website within seconds (the API asks it to refresh); this is only the safety net. */
const listCache = { sMaxAge: 60, staleWhileRevalidate: 600 };
const mediaKey = z.string().regex(/^[a-f0-9]{24}\.webp$/);

/**
 * What the public website reads (no sign-in, cached). Only published content, and never a price.
 * `media/:key` serves an uploaded picture: the website forwards its own `/media/<key>` to it.
 */
@Controller('public')
export class PublicContentController {
  constructor(
    private readonly content: PublicContentService,
    private readonly media: MediaService,
  ) {}

  @Public()
  @PublicCache(listCache)
  @Get('gallery')
  gallery() {
    return this.content.gallery();
  }

  @Public()
  @PublicCache(listCache)
  @Get('videos')
  videos() {
    return this.content.videos();
  }

  @Public()
  @PublicCache(listCache)
  @Get('stories')
  stories() {
    return this.content.stories();
  }

  @Public()
  @PublicCache(listCache)
  @Get('offers')
  offers() {
    return this.content.offers();
  }

  @Public()
  @PublicCache(listCache)
  @Get('departures')
  departures() {
    return this.content.departures();
  }

  @Public()
  @PublicCache(listCache)
  @Get('tours')
  tours() {
    return this.content.tours();
  }

  @Public()
  @PublicCache(listCache)
  @Get('texts')
  texts() {
    return this.content.texts();
  }

  @Public()
  @PublicCache(listCache)
  @Get('faq')
  faq() {
    return this.content.faq();
  }

  @Public()
  @PublicCache(listCache)
  @Get('site')
  site() {
    return this.content.site();
  }

  /** A stored picture. Its name is made from its content, so it never changes and may be cached for a year. */
  @Public()
  @PublicCache({ sMaxAge: 31_536_000 })
  @Get('media/:key')
  async picture(@Param('key', { schema: mediaKey }) key: string) {
    try {
      const file = await this.media.open(key);
      return new Response(Readable.toWeb(file.body) as ReadableStream, {
        headers: {
          'content-type': file.contentType,
          'content-length': String(file.size),
          'cache-control': 'public, max-age=31536000, immutable',
          ...(file.etag ? { etag: file.etag } : {}),
        },
      });
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) throw new NotFoundException({ statusCode: 404, error: 'not_found', message: 'No such picture' });
      throw error;
    }
  }
}
