import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

/** The Reports area of the Staff Portal: requests, bookings won and lost, conversion, money, departure load and workload. */
@Module({ controllers: [ReportsController], providers: [ReportsService] })
export class ReportsModule {}
