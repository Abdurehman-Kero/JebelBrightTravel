import { HttpException, Injectable, Logger } from '@nestjs/common';
import { createBookingReference, serviceSaleModes } from '@jebel/shared';
import type { z } from 'zod';
import { PrismaService } from '../../database/prisma.service.js';
import { RequestAlert } from './request-alert.js';
import { requestServices, type requestSchema } from './requests.schemas.js';

/** How many requests one phone number may send in an hour: more than a person asks for, fewer than a script sends. */
export const MAX_REQUESTS_PER_PHONE_PER_HOUR = 5;
const ATTEMPTS = 5;

/** The reference a quiet drop answers with: it has the shape of a reference and belongs to no booking. */
const DROPPED_REFERENCE = 'JB-00-000000';

/**
 * The public "Ask for your price" form: a request becomes a booking in the first stage ("new request", source: website) for a customer found
 * by phone number (created when new), with the first step in its history. Staff see it in the Staff Portal's Inbox at once. A phone number
 * that sends too many requests is refused, and a request that fills the hidden trap field is answered as if it worked and stored nowhere.
 * No price is involved: staff answer by phone (decision D1).
 */
@Injectable()
export class RequestsService {
  private readonly logger = new Logger(RequestsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly alert: RequestAlert,
  ) {}

  async create(input: z.output<typeof requestSchema>): Promise<{ reference: string }> {
    if (input.website && input.website.trim() !== '') return { reference: DROPPED_REFERENCE };

    const since = new Date(Date.now() - 3_600_000);
    const recent = await this.prisma.booking.count({ where: { source: 'web', requestReceivedAt: { gte: since }, customer: { phone: input.phone } } });
    if (recent >= MAX_REQUESTS_PER_PHONE_PER_HOUR) throw new HttpException({ statusCode: 429, error: 'too_many_requests', message: 'Too many requests from this phone number' }, 429);

    const serviceKey = requestServices[input.service];
    for (let attempt = 1; ; attempt += 1) {
      try {
        const reference = await this.prisma.$transaction(async (tx) => {
          const now = new Date();
          const existing = await tx.customer.findUnique({ where: { phone: input.phone } });
          // A known customer keeps the name staff have for them; what the form adds (language, a missing email, the consent) is filled in.
          const customer = existing
            ? await tx.customer.update({ where: { id: existing.id }, data: { language: input.language, ...(input.email && !existing.email ? { email: input.email } : {}), ...(existing.consentAt ? {} : { consentAt: now }) } })
            : await tx.customer.create({ data: { name: input.name, phone: input.phone, email: input.email, language: input.language, source: 'web', consentAt: now } });
          const booking = await tx.booking.create({
            data: {
              reference: createBookingReference(),
              serviceKey,
              saleMode: serviceSaleModes[serviceKey],
              customerId: customer.id,
              stage: 'new_request',
              source: 'web',
              language: input.language,
              details: { summary: input.details, callTime: input.callTime, preferred: input.preferred, via: 'website' },
              requestReceivedAt: now,
            },
          });
          await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'created', visibleToCustomer: true, data: { source: 'web' } } });
          return booking.reference;
        });
        void this.alert.send({ reference, service: serviceKey, name: input.name, phone: input.phone, language: input.language, callTime: input.callTime, details: input.details });
        return { reference };
      } catch (error) {
        // A clash on the reference (or on the phone, when the same customer sent twice at once): try again with a new one.
        if ((error as { code?: string }).code === 'P2002' && attempt < ATTEMPTS) continue;
        this.logger.error(`A request could not be saved: ${error instanceof Error ? error.message : String(error)}`);
        throw error;
      }
    }
  }
}
