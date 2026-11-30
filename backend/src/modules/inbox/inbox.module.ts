import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module.js';
import { InboxController } from './inbox.controller.js';
import { InboxService } from './inbox.service.js';

/** The Staff Portal's Inbox: requests from the website, Hajj pre-registrations, messages, and the requests whose price was sent. */
@Module({ imports: [BookingsModule], controllers: [InboxController], providers: [InboxService] })
export class InboxModule {}
