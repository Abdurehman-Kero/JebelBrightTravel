import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-node';
import { CurrentUser } from '@nestjs/authentication';
import { ConfigService } from '@nestjs/config';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import type { Env } from '../../config/env.js';
import { FaqContentService } from './faq-content.service.js';
import { MAX_UPLOAD_BYTES, MediaService } from './media.service.js';
import { WebsiteContentService } from './website-content.service.js';
import {
  faqCreateSchema,
  faqUpdateSchema,
  galleryCreateSchema,
  galleryUpdateSchema,
  idSchema,
  offerCreateSchema,
  offerUpdateSchema,
  reorderSchema,
  siteSchema,
  storyCreateSchema,
  storyUpdateSchema,
  videoCreateSchema,
  videoUpdateSchema,
} from './website.schemas.js';

type Body<T extends z.ZodType> = z.output<T>;

/**
 * Everything the public website shows that people keep up to date: gallery photos, trip videos, traveler stories,
 * announcement posters, questions and answers, and the contact details. For anyone with the Website area (the CEO, and staff the
 * CEO gave it to; staff have it by default). Nothing here is public: the website reads the published part through `/api/public/...`.
 */
@Controller('staff/admin/website')
@UseGuards(StaffAccessGuard)
@RequiresArea('website')
export class WebsiteAdminController {
  constructor(
    private readonly content: WebsiteContentService,
    private readonly faq: FaqContentService,
    private readonly media: MediaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  // ── Where the website is ──────────────────────────────────────────────────────────────────────────────────────────
  /**
   * The public website's address: the API's `FRONTEND_URL`, the same one it refreshes the site at after a change. The portal's "See it on the
   * website" buttons open it, so there is one setting for the address (here) and no second copy to keep right in the portal.
   */
  @Get('site-address')
  siteAddress() {
    return { url: this.config.get('FRONTEND_URL', { infer: true }) };
  }

  // ── Pictures ──────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Uploads one picture (JPEG, PNG, WebP or AVIF, at most 12 MB) and returns its id: items then refer to it by that id. */
  @Post('media')
  @HttpCode(201)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }))
  upload(@UploadedFile() file: { buffer: Buffer } | undefined) {
    if (!file?.buffer?.length) throw new BadRequestException({ statusCode: 400, error: 'no_file', message: 'Choose a picture to upload' });
    return this.media.save(file.buffer);
  }

  // ── Gallery ───────────────────────────────────────────────────────────────────────────────────────────────────────
  @Get('gallery')
  listGallery() {
    return this.content.listGallery();
  }

  @Post('gallery')
  @HttpCode(201)
  createGallery(@CurrentUser() actor: StaffPrincipal, @Body({ schema: galleryCreateSchema }) body: Body<typeof galleryCreateSchema>) {
    return this.content.createGallery(actor, body);
  }

  @Post('gallery/reorder')
  @HttpCode(204)
  async reorderGallery(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.content.reorderGallery(actor, body.ids);
  }

  @Patch('gallery/:id')
  updateGallery(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: galleryUpdateSchema }) body: Body<typeof galleryUpdateSchema>) {
    return this.content.updateGallery(actor, id, body);
  }

  @Delete('gallery/:id')
  @HttpCode(204)
  async removeGallery(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.content.removeGallery(actor, id);
  }

  // ── Trip videos ───────────────────────────────────────────────────────────────────────────────────────────────────
  @Get('videos')
  listVideos() {
    return this.content.listVideos();
  }

  @Post('videos')
  @HttpCode(201)
  createVideo(@CurrentUser() actor: StaffPrincipal, @Body({ schema: videoCreateSchema }) body: Body<typeof videoCreateSchema>) {
    return this.content.createVideo(actor, body);
  }

  @Post('videos/reorder')
  @HttpCode(204)
  async reorderVideos(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.content.reorderVideos(actor, body.ids);
  }

  @Patch('videos/:id')
  updateVideo(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: videoUpdateSchema }) body: Body<typeof videoUpdateSchema>) {
    return this.content.updateVideo(actor, id, body);
  }

  /** Fetches the cover of a YouTube or TikTok video again (for a video that has none). */
  @Post('videos/:id/cover')
  @HttpCode(200)
  fetchVideoCover(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    return this.content.fetchVideoCover(actor, id);
  }

  @Delete('videos/:id')
  @HttpCode(204)
  async removeVideo(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.content.removeVideo(actor, id);
  }

  // ── Traveler stories ──────────────────────────────────────────────────────────────────────────────────────────────
  @Get('stories')
  listStories() {
    return this.content.listStories();
  }

  @Post('stories')
  @HttpCode(201)
  createStory(@CurrentUser() actor: StaffPrincipal, @Body({ schema: storyCreateSchema }) body: Body<typeof storyCreateSchema>) {
    return this.content.createStory(actor, body);
  }

  @Post('stories/reorder')
  @HttpCode(204)
  async reorderStories(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.content.reorderStories(actor, body.ids);
  }

  @Patch('stories/:id')
  updateStory(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: storyUpdateSchema }) body: Body<typeof storyUpdateSchema>) {
    return this.content.updateStory(actor, id, body);
  }

  @Post('stories/:id/cover')
  @HttpCode(200)
  fetchStoryCover(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    return this.content.fetchStoryCover(actor, id);
  }

  @Delete('stories/:id')
  @HttpCode(204)
  async removeStory(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.content.removeStory(actor, id);
  }

  // ── Announcement posters ──────────────────────────────────────────────────────────────────────────────────────────
  @Get('offers')
  listOffers() {
    return this.content.listOffers();
  }

  @Post('offers')
  @HttpCode(201)
  createOffer(@CurrentUser() actor: StaffPrincipal, @Body({ schema: offerCreateSchema }) body: Body<typeof offerCreateSchema>) {
    return this.content.createOffer(actor, body);
  }

  @Patch('offers/:id')
  updateOffer(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: offerUpdateSchema }) body: Body<typeof offerUpdateSchema>) {
    return this.content.updateOffer(actor, id, body);
  }

  @Delete('offers/:id')
  @HttpCode(204)
  async removeOffer(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.content.removeOffer(actor, id);
  }

  // ── Questions and answers ─────────────────────────────────────────────────────────────────────────────────────────
  @Get('faq')
  listFaq() {
    return this.faq.list();
  }

  @Post('faq')
  @HttpCode(201)
  createFaq(@CurrentUser() actor: StaffPrincipal, @Body({ schema: faqCreateSchema }) body: Body<typeof faqCreateSchema>) {
    return this.faq.create(actor, body);
  }

  /** The ids of one topic's questions, in the order they should appear. */
  @Post('faq/reorder')
  @HttpCode(204)
  async reorderFaq(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.faq.reorder(actor, body.ids);
  }

  @Patch('faq/:id')
  updateFaq(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: faqUpdateSchema }) body: Body<typeof faqUpdateSchema>) {
    return this.faq.update(actor, id, body);
  }

  @Delete('faq/:id')
  @HttpCode(204)
  async removeFaq(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.faq.remove(actor, id);
  }

  // ── Contact details ───────────────────────────────────────────────────────────────────────────────────────────────
  @Get('site')
  getSite() {
    return this.content.getSite();
  }

  @Put('site')
  saveSite(@CurrentUser() actor: StaffPrincipal, @Body({ schema: siteSchema }) body: Body<typeof siteSchema>) {
    return this.content.saveSite(actor, body);
  }
}
