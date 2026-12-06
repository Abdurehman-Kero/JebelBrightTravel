import { Module } from '@nestjs/common';
import { BookingsActionsService } from './bookings-actions.service.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsDashboard } from './bookings.dashboard.js';
import { BookingsService } from './bookings.service.js';

/** The Staff Portal's Bookings, Today and booking page: the list and its views, one booking in full, and what staff do to it. */
@Module({ controllers: [BookingsController], providers: [BookingsService, BookingsActionsService, BookingsDashboard], exports: [BookingsService, BookingsActionsService] })
export class BookingsModule {}
