import { Module } from '@nestjs/common';
import { CatalogAdminController } from './catalog-admin.controller.js';
import { DeparturesContentService } from './departures-content.service.js';
import { FaqContentService } from './faq-content.service.js';
import { MediaService } from './media.service.js';
import { PackagesContentService } from './packages-content.service.js';
import { PublicContentController } from './public-content.controller.js';
import { PublicContentService } from './public-content.service.js';
import { RevalidateService } from './revalidate.service.js';
import { TextsAdminController } from './texts-admin.controller.js';
import { TextsContentService } from './texts-content.service.js';
import { ToursContentService } from './tours-content.service.js';
import { VideoLinksService } from './video-links.service.js';
import { WebsiteAdminController } from './website-admin.controller.js';
import { WebsiteContentService } from './website-content.service.js';

/**
 * The content of the public website, edited in the Staff Portal's Website area and read by the website: gallery photos,
 * trip videos, traveler stories, announcement posters, questions and answers, contact details, and the page texts (About, why us, how it works, legal). See docs/plan/03-website.md.
 * Photos are stored through `@nestjs/storage` (the "photos" disk configured in app.module.ts).
 */
@Module({
  controllers: [WebsiteAdminController, CatalogAdminController, TextsAdminController, PublicContentController],
  providers: [MediaService, RevalidateService, VideoLinksService, WebsiteContentService, FaqContentService, PackagesContentService, ToursContentService, DeparturesContentService, TextsContentService, PublicContentService],
  exports: [MediaService, RevalidateService],
})
export class WebsiteModule {}
