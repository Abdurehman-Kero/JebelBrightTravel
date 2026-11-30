import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentSession, CurrentUser, Public, SessionService, SignInService, type SessionRecord } from '@nestjs/authentication';
import { StaffAccessGuard } from './staff-access.guard.js';
import { signInLimit } from './rate-limits.js';
import { changePasswordSchema, signInSchema, type ChangePasswordBody, type SignInBody } from './auth.schemas.js';
import { StaffAuthService } from './staff-auth.service.js';
import type { StaffPrincipal } from './staff-principal.js';

/**
 * Staff sign-in: email and password, nothing else. The session is an httpOnly cookie; no secret is ever returned in a body.
 * (Choosing a first password through an invitation link is in staff-invite.controller.ts.)
 */
@Controller('staff/auth')
export class StaffAuthController {
  constructor(
    private readonly auth: StaffAuthService,
    private readonly signInService: SignInService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  @Throttle(signInLimit)
  signIn(@Body({ schema: signInSchema }) body: SignInBody) {
    return this.auth.signInWithPassword(body.email, body.password);
  }

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    await this.signInService.signOut();
  }

  /** Who is signed in (with what they may open), and whether they must choose their own password first. */
  @Get('me')
  async me(@CurrentUser() user: StaffPrincipal) {
    return { user, mustChangePassword: await this.auth.mustChangePassword(user.id) };
  }

  /** Choosing a new password (needs the current one). Also how someone replaces a temporary password made on the command line. */
  @Post('password/change')
  @HttpCode(204)
  @Throttle(signInLimit)
  async changePassword(@CurrentUser() user: StaffPrincipal, @CurrentSession() session: SessionRecord, @Body({ schema: changePasswordSchema }) body: ChangePasswordBody) {
    await this.auth.changePassword(user, session.id, body.currentPassword, body.newPassword);
  }

  /** "Sign out everywhere": every browser of this person, this one included. */
  @UseGuards(StaffAccessGuard)
  @Post('sign-out-everywhere')
  @HttpCode(204)
  async signOutEverywhere(@CurrentUser() user: StaffPrincipal) {
    await this.signInService.signOutEverywhere(user.id);
  }

  /** The browsers this person is signed in on (device and time), for a "where you are signed in" list. */
  @UseGuards(StaffAccessGuard)
  @Get('sessions')
  async listSessions(@CurrentUser() user: StaffPrincipal, @CurrentSession() current: SessionRecord) {
    const sessions = await this.sessions.list(user.id);
    return sessions.map((session) => ({
      current: session.id === current.id,
      createdAt: session.createdAt,
      lastActiveAt: session.lastActiveAt,
      userAgent: (session.metadata?.userAgent as string | undefined) ?? null,
    }));
  }
}
