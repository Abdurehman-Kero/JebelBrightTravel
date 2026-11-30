import { Module } from '@nestjs/common';
import { RequestAlert } from './request-alert.js';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';

/** The public "Ask for your price" form: a request becomes a new booking request that staff see in the Staff Portal's Inbox. */
@Module({ controllers: [RequestsController], providers: [RequestsService, RequestAlert] })
export class RequestsModule {}
