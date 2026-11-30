import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { TextsContentService } from './texts-content.service.js';
import { pageTextKeySchema, pageTextSchema } from './website.schemas.js';

type Body<T extends z.ZodType> = z.output<T>;

/** The website's page texts (About, why us, how it works, legal pages): the Website area, so the CEO and staff who have it. */
@Controller('staff/admin/website/texts')
@UseGuards(StaffAccessGuard)
@RequiresArea('website')
export class TextsAdminController {
  constructor(private readonly texts: TextsContentService) {}

  @Get()
  list() {
    return this.texts.list();
  }

  @Put(':key')
  save(@CurrentUser() actor: StaffPrincipal, @Param('key', { schema: pageTextKeySchema }) key: string, @Body({ schema: pageTextSchema }) body: Body<typeof pageTextSchema>) {
    return this.texts.save(actor, key, body);
  }
}
