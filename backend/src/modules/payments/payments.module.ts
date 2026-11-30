import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

/** The Payments area of the Staff Portal: record, verify and reject payments, with the daily and monthly summary. */
@Module({ controllers: [PaymentsController], providers: [PaymentsService] })
export class PaymentsModule {}
