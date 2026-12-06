import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import type { Env } from '../../config/env.js';
import { PrismaService } from '../../database/prisma.service.js';
import { mailIsSetUp } from '../../common/mail/mail-setup.js';
import { buildInviteEmail } from './invite-email.js';
import { INVITE_DAYS, StaffAdmin, StaffAdminError, type CreateStaffInput, type Invitation, type StaffSummary, type UpdateStaffInput } from './staff-admin.js';
import type { StaffPrincipal } from './staff-principal.js';

/**
 * The invitation as the admin's screen gets it. When the email went out, that is all the admin learns: the link travels only in the
 * email to the person's own address (so the admin never holds a key to someone else's account). Only when the email could not be sent
 * (no mail server is set up, or it refused the message) is the link returned, so the admin can pass it on by hand (Telegram,
 * WhatsApp); it works once, for a few days.
 */
export interface InviteDelivery {
  /** Only when the email was not sent. */
  link?: string;
  expiresAt: Date;
  emailed: boolean;
  /** Why it was not emailed: no mail server is configured, or the mail server refused it. */
  emailProblem?: 'not_configured' | 'send_failed';
  /** What the mail server said, for the admin and for whoever sets the server up (no password or link in it). */
  emailDetail?: string;
}

/** What the Staff Portal's Settings screen and the invitation page need: StaffAdmin's rules, the link, the email, and clear HTTP errors. */
@Injectable()
export class StaffInvitations {
  private readonly logger = new Logger(StaffInvitations.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
    private readonly config: ConfigService<Env, true>,
    private readonly mailer: Mailer,
  ) {
    // Without a mail server nobody gets their invitation by email: the admin would have to pass each link on by hand.
    if (config.get('NODE_ENV', { infer: true }) === 'production' && !mailIsSetUp(config)) {
      this.logger.warn('No mail service is set (BREVO_API_KEY or SMTP_URL): invitations to new staff cannot be emailed (the admin is shown the link instead). See docs/deploy-beta.md, "Email".');
    }
  }

  /** The rules, recorded in the audit log as done by this admin. */
  private admin(actor: StaffPrincipal | null) {
    return new StaffAdmin(this.prisma, this.hasher, undefined, actor?.id ?? null);
  }

  /** Turns the rules' refusals into answers with a code the screen can show in the right language. */
  private async run<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (!(error instanceof StaffAdminError)) throw error;
      switch (error.code) {
        case 'exists':
          throw new ConflictException({ statusCode: 409, error: 'exists', message: error.message });
        case 'not_found':
          throw new NotFoundException({ statusCode: 404, error: 'not_found', message: error.message });
        case 'invite_invalid':
          throw new NotFoundException({ statusCode: 404, error: 'invite_invalid', message: error.message });
        case 'weak_password':
          throw new BadRequestException({ statusCode: 400, error: 'weak_password', reasons: error.reasons, message: error.message });
        default:
          // invalid, last_admin, email_locked, inactive: the code tells the screen which sentence to show.
          throw new BadRequestException({ statusCode: 400, error: error.code, message: error.message });
      }
    }
  }

  list(): Promise<StaffSummary[]> {
    return this.admin(null).list();
  }

  async add(actor: StaffPrincipal, input: CreateStaffInput): Promise<{ user: StaffSummary; invite: InviteDelivery }> {
    return this.run(async () => {
      const admin = this.admin(actor);
      const invitation = await admin.invite(input);
      return { user: await this.summary(admin, invitation.user.id), invite: await this.deliver(invitation) };
    });
  }

  /** A new link: for a lost message, an expired link, or a forgotten password. */
  async resend(actor: StaffPrincipal, id: string): Promise<{ user: StaffSummary; invite: InviteDelivery }> {
    return this.run(async () => {
      const admin = this.admin(actor);
      const invitation = await admin.reinvite(id);
      return { user: await this.summary(admin, id), invite: await this.deliver(invitation) };
    });
  }

  update(actor: StaffPrincipal, id: string, input: UpdateStaffInput): Promise<StaffSummary> {
    return this.run(() => this.admin(actor).update(id, input));
  }

  /** What the invitation page shows. Unknown, used and expired links are all the same 404. */
  async info(token: string) {
    const info = await this.admin(null).inviteInfo(token);
    if (!info) throw new NotFoundException({ statusCode: 404, error: 'invite_invalid', message: 'This link does not work any more' });
    return info;
  }

  accept(token: string, password: string) {
    return this.run(() => this.admin(null).acceptInvite(token, password));
  }

  private async summary(admin: StaffAdmin, id: string): Promise<StaffSummary> {
    return (await admin.list()).find((entry) => entry.id === id)!;
  }

  private async deliver(invitation: Invitation): Promise<InviteDelivery> {
    const { user, token, expiresAt } = invitation;
    const link = `${this.config.get('STAFF_PORTAL_URL', { infer: true })}/invite/${token}?lang=${user.language}`;
    const result: InviteDelivery = { link, expiresAt, emailed: false };

    if (!mailIsSetUp(this.config)) {
      result.emailProblem = 'not_configured';
      // A development convenience (the admin's screen shows the link too). Never in production: logs are not a safe place for a link.
      if (this.config.get('NODE_ENV', { infer: true }) !== 'production') this.logger.log(`Invitation for ${user.email} (no mail service is set, so no email was sent): ${link}`);
      return result;
    }
    try {
      const email = buildInviteEmail({ language: user.language, name: user.name, role: user.role, areas: user.areas, link, days: INVITE_DAYS });
      await this.mailer.send({ to: { name: user.name, address: user.email }, subject: email.subject, text: email.text, html: email.html });
      result.emailed = true;
      delete result.link;
    } catch (error) {
      // The address (not the link) goes in the log: the admin has the link on screen and can send it by hand.
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`The invitation email to ${user.email} was not sent: ${reason}`);
      result.emailProblem = 'send_failed';
      result.emailDetail = reason.replace(/\s+/g, ' ').slice(0, 300);
    }
    return result;
  }
}
