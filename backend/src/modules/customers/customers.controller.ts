import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { customerIdSchema, customersQuerySchema, customerUpdateSchema } from './customers.schemas.js';
import { CustomersService } from './customers.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Customers area: the CEO, and staff the CEO gave the area to. Nothing here is public. */
@Controller('staff/customers')
@UseGuards(StaffAccessGuard)
@RequiresArea('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  list(@Query({ schema: customersQuerySchema }) query: Out<typeof customersQuerySchema>) {
    return this.customers.list(query);
  }

  @Get(':id')
  get(@Param('id', { schema: customerIdSchema }) id: string) {
    return this.customers.get(id);
  }

  @Patch(':id')
  update(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: customerIdSchema }) id: string, @Body({ schema: customerUpdateSchema }) body: Out<typeof customerUpdateSchema>) {
    return this.customers.update(actor, id, body);
  }
}
