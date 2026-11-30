import { Module } from '@nestjs/common';
import { UmrahHajjController } from './umrah-hajj.controller.js';
import { UmrahHajjService } from './umrah-hajj.service.js';

/** The Umrah & Hajj area of the Staff Portal: departures, who is on them, readiness, internal prices and the manifest. */
@Module({ controllers: [UmrahHajjController], providers: [UmrahHajjService] })
export class UmrahHajjModule {}
