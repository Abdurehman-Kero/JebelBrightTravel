import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, SessionCookieProvider, type SessionRecord } from '@nestjs/authentication';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from './staff-principal.js';

/**
 * Turns the session cookie into the person it belongs to. A person who was deactivated (or deleted) after signing in
 * gets `null`, which ends their session on the next request.
 */
@Injectable()
export class StaffSessionProvider extends SessionCookieProvider<StaffPrincipal> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected async validate(session: SessionRecord): Promise<StaffPrincipal | null> {
    const user = await this.prisma.staffUser.findFirst({
      where: { id: session.userId, active: true },
      select: { id: true, name: true, email: true, role: true, areas: true, language: true },
    });
    return user;
  }
}
