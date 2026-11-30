import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module.js';
import { DocumentsController } from './documents.controller.js';
import { DocumentsService } from './documents.service.js';

/** The customers' documents: private files on a booking, uploaded, opened, checked or refused by staff. */
@Module({ imports: [BookingsModule], controllers: [DocumentsController], providers: [DocumentsService] })
export class DocumentsModule {}
