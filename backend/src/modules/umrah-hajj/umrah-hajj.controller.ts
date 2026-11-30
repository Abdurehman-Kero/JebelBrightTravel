import { Body, Controller, Get, Header, Param, Patch, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { departureIdSchema, departureOpsSchema, departuresQuerySchema } from './umrah-hajj.schemas.js';
import { UmrahHajjService } from './umrah-hajj.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Umrah & Hajj area (the `umrah_hajj` area): the CEO, and staff the CEO gave it to. Internal prices are shown here, never on the website. */
@Controller('staff/umrah-hajj')
@UseGuards(StaffAccessGuard)
@RequiresArea('umrah_hajj')
export class UmrahHajjController {
  constructor(private readonly service: UmrahHajjService) {}

  @Get('departures')
  list(@Query({ schema: departuresQuerySchema }) query: Out<typeof departuresQuerySchema>) {
    return this.service.listDepartures(query);
  }

  @Get('departures/:id')
  get(@Param('id', { schema: departureIdSchema }) id: string) {
    return this.service.getDeparture(id);
  }

  @Patch('departures/:id')
  update(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: departureIdSchema }) id: string, @Body({ schema: departureOpsSchema }) body: Out<typeof departureOpsSchema>) {
    return this.service.updateOps(actor, id, body);
  }

  /** The manifest as a file Excel opens (names, passports, visa and ticket state). Private: it carries passport numbers. */
  @Get('departures/:id/manifest.csv')
  @Header('content-type', 'text/csv; charset=utf-8')
  async manifest(@Param('id', { schema: departureIdSchema }) id: string) {
    const { filename, csv } = await this.service.manifest(id);
    return new StreamableFile(Buffer.from(csv, 'utf8'), { type: 'text/csv; charset=utf-8', disposition: `attachment; filename="${filename}"` });
  }
}
