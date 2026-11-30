import { Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { paymentIdSchema, paymentRecordSchema, paymentRejectSchema, paymentsQuerySchema } from './payments.schemas.js';
import { PaymentsService } from './payments.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Payments area (the `payments` area): the CEO, and staff the CEO gave it to (for example the person who verifies receipts). */
@Controller('staff/payments')
@UseGuards(StaffAccessGuard)
@RequiresArea('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list(@Query({ schema: paymentsQuerySchema }) query: Out<typeof paymentsQuerySchema>) {
    return this.payments.list(query);
  }

  @Post()
  @HttpCode(201)
  record(@CurrentUser() actor: StaffPrincipal, @Body({ schema: paymentRecordSchema }) body: Out<typeof paymentRecordSchema>) {
    return this.payments.record(actor, body);
  }

  @Post(':id/verify')
  @HttpCode(200)
  verify(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: paymentIdSchema }) id: string) {
    return this.payments.verify(actor, id);
  }

  @Post(':id/reject')
  @HttpCode(200)
  reject(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: paymentIdSchema }) id: string, @Body({ schema: paymentRejectSchema }) body: Out<typeof paymentRejectSchema>) {
    return this.payments.reject(actor, id, body);
  }
}
