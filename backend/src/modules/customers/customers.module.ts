import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';

/** The Customers area of the Staff Portal (profile, travelers with passport warnings, bookings, notes). See docs/plan/04-staff-portal.md. */
@Module({ controllers: [CustomersController], providers: [CustomersService] })
export class CustomersModule {}
