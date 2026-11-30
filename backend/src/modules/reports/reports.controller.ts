import { Controller, Get, Query, StreamableFile, UseGuards } from '@nestjs/common';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import { reportQuerySchema } from './reports.schemas.js';
import { ReportsService } from './reports.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/** The Staff Portal's Reports area (the `reports` area): the CEO, and staff the CEO gave it to. */
@Controller('staff/reports')
@UseGuards(StaffAccessGuard)
@RequiresArea('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get()
  summary(@Query({ schema: reportQuerySchema }) query: Out<typeof reportQuerySchema>) {
    return this.reports.summary(query);
  }

  /** The bookings of the period as a file Excel opens. Private: it carries customers' names and phone numbers. */
  @Get('bookings.csv')
  async bookingsCsv(@Query({ schema: reportQuerySchema }) query: Out<typeof reportQuerySchema>) {
    const { filename, csv } = await this.reports.bookingsCsv(query);
    return new StreamableFile(Buffer.from(csv, 'utf8'), { type: 'text/csv; charset=utf-8', disposition: `attachment; filename="${filename}"` });
  }
}
