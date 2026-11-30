import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { signInLimit } from './rate-limits.js';
import { StaffInvitations } from './staff-invitations.service.js';

// The token is 32 random bytes in base64url (43 characters). Anything else cannot be a real link.
const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const acceptSchema = z.object({ token: tokenSchema, password: z.string().min(1).max(1024) });

/**
 * The invitation link, for a person who is not signed in yet (so every route is `@Public()`): see who the link is for,
 * and choose a password. Unknown, used and expired links all answer the same 404 `invite_invalid`.
 */
@Controller('staff/auth/invite')
export class StaffInviteController {
  constructor(private readonly invitations: StaffInvitations) {}

  /** Who this link is for and what their account can open (the page shows it before they choose a password). */
  @Public()
  @Get(':token')
  @Throttle(signInLimit)
  info(@Param('token', { schema: tokenSchema }) token: string) {
    return this.invitations.info(token);
  }

  /** Chooses the password and spends the link. The Staff Portal then signs the person in with it. A weak password is a 400 with the reasons. */
  @Public()
  @Post('accept')
  @HttpCode(204)
  @Throttle(signInLimit)
  async accept(@Body({ schema: acceptSchema }) body: z.infer<typeof acceptSchema>) {
    await this.invitations.accept(body.token, body.password);
  }
}
