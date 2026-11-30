import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { canAccess } from '@jebel/shared';
import type { StaffPrincipal } from './staff-principal.js';

const ADMIN_ONLY = 'jebel:admin-only';
const REQUIRES_AREA = 'jebel:requires-area';

/**
 * Marks a staff route (or a whole controller) that only admins (the CEO) may use: adding people, choosing what they can
 * open, the settings (`adminOnlyAreas` in @jebel/shared). Staff get 403 `admin_only`, however their areas are set.
 */
export const AdminOnly = () => SetMetadata(ADMIN_ONLY, true);

/**
 * Marks a staff route that needs one of the areas an admin switches on per person (`staffAreas` in @jebel/shared), for
 * example `@RequiresArea('payments')` on the route that confirms a payment. Admins always pass; staff need the switch on,
 * otherwise 403 `no_access`.
 */
export const RequiresArea = (area: string) => SetMetadata(REQUIRES_AREA, area);

/**
 * Put on every staff route that does real work (`@UseGuards(StaffAccessGuard)`), after the global sign-in guard.
 * - Routes marked `@AdminOnly()` refuse staff accounts with 403 `admin_only`.
 * - Routes marked `@RequiresArea(...)` refuse staff whose switch for that area is off with 403 `no_access`.
 */
@Injectable()
export class StaffAccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const user = context.switchToHttp().getRequest<{ user?: StaffPrincipal | null }>().user;
    if (!user) return false; // the global guard already refused anonymous callers; this is only a safety net
    const targets = [context.getHandler(), context.getClass()];
    if (user.role !== 'admin' && this.reflector.getAllAndOverride<boolean>(ADMIN_ONLY, targets)) {
      throw new ForbiddenException({ statusCode: 403, error: 'admin_only', message: 'Only the CEO can do this' });
    }
    const area = this.reflector.getAllAndOverride<string | undefined>(REQUIRES_AREA, targets);
    if (area && !canAccess(user, area)) {
      throw new ForbiddenException({ statusCode: 403, error: 'no_access', message: 'The CEO has not given you access to this' });
    }
    return true;
  }
}
