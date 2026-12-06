import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';
import type { Env } from '../../config/env.js';
import { mailIsSetUp } from '../../common/mail/mail-setup.js';

export interface NewRequest {
  reference: string;
  service: string;
  name: string;
  phone: string;
  language: string;
  callTime: string;
  details: string;
}

/** The plain text of the alert: what the customer asked and how to reach them, and where to answer it. Internal: it goes to staff only. */
export function alertText(request: NewRequest, inboxUrl: string): string {
  return [
    `A new request came in on the website: ${request.reference}`,
    '',
    `Service: ${request.service}`,
    `Name: ${request.name}`,
    `Phone: ${request.phone}`,
    `Language: ${request.language}`,
    `Best time to call: ${request.callTime}`,
    '',
    request.details,
    '',
    `Answer it in the Staff Portal: ${inboxUrl}`,
  ].join('\n');
}

/**
 * Tells the people the CEO chose (`REQUEST_NOTIFY_EMAILS`) that a request arrived, so nobody has to keep the Inbox open to see it. It is
 * a convenience on top of the Inbox, never a condition: nothing is sent when no address or no mail server is set, and a failed email is
 * only logged: it never delays or fails the customer's request.
 */
@Injectable()
export class RequestAlert {
  private readonly logger = new Logger(RequestAlert.name);

  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly mailer: Mailer,
  ) {}

  async send(request: NewRequest): Promise<void> {
    const recipients = this.config.get('REQUEST_NOTIFY_EMAILS', { infer: true }) ?? [];
    if (recipients.length === 0) return;
    const inboxUrl = `${this.config.get('STAFF_PORTAL_URL', { infer: true })}/inbox`;
    if (!mailIsSetUp(this.config)) {
      // Development: no mail server, so say so in the log (the Inbox shows the request anyway).
      if (this.config.get('NODE_ENV', { infer: true }) !== 'production') this.logger.log(`New request ${request.reference} (no mail service is set, so no alert was emailed to ${recipients.length} address(es))`);
      return;
    }
    try {
      await this.mailer.send({ to: recipients.map((address) => ({ address })), subject: `New request ${request.reference}: ${request.service}`, text: alertText(request, inboxUrl) });
    } catch (error) {
      this.logger.error(`The alert for request ${request.reference} was not emailed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
