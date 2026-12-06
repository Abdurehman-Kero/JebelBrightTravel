import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuthenticationModule } from '@nestjs/authentication';
import type { Env } from '../../config/env.js';
import { StaffAccessGuard } from './staff-access.guard.js';
import { StaffActiveTime, StaffActiveTimeInterceptor } from './staff-active-time.js';
import { StaffAdminController } from './staff-admin.controller.js';
import { StaffAuthController } from './staff-auth.controller.js';
import { StaffInviteController } from './staff-invite.controller.js';
import { StaffInvitations } from './staff-invitations.service.js';
import { StaffAuthService } from './staff-auth.service.js';
import { StaffAuthStore } from './staff-auth.store.js';
import { StaffSessionProvider } from './staff-session.provider.js';

/**
 * Staff sign-in on `@nestjs/authentication` (chosen over Better Auth after a short test: it plugs into Nest's guards,
 * keeps its state in our own tables through the small store in staff-auth.store.ts, and ships a contract test for stores). It registers a global guard: every route
 * needs a signed-in person unless it is marked `@Public()`.
 */
@Module({
  imports: [
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        session: {
          // Staff work office hours: signed out after 12 hours however active, or 2 hours after the last request.
          absoluteTtl: '12h',
          idleTtl: '2h',
          cookie: { secure: config.get('AUTH_COOKIE_SECURE', { infer: true }) },
          trustedOrigins: config.get('STAFF_ORIGINS', { infer: true }),
          metadata: (request) => ({ userAgent: String(request.headers['user-agent'] ?? '').slice(0, 200), ip: request.ip ?? null }),
        },
      }),
    }),
  ],
  controllers: [StaffAuthController, StaffInviteController, StaffAdminController],
  providers: [StaffAuthStore, StaffSessionProvider, StaffAuthService, StaffInvitations, StaffAccessGuard, StaffActiveTime, { provide: APP_INTERCEPTOR, useClass: StaffActiveTimeInterceptor }],
  exports: [StaffAccessGuard],
})
export class AuthModule {}
