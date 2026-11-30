import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import type { z } from 'zod';
import { requestSchema } from './requests.schemas.js';
import { RequestsService } from './requests.service.js';

/**
 * The website's "Ask for your price" form posts here. No sign-in, never cached. The limit per address is generous because the website
 * server may stand in front of every visitor; the limit that matters is per phone number (in the service).
 */
@Controller('public/requests')
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post()
  @HttpCode(201)
  create(@Body({ schema: requestSchema }) body: z.output<typeof requestSchema>) {
    return this.requests.create(body);
  }
}
