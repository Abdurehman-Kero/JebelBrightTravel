import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { AdminOnly, RequiresArea, StaffAccessGuard } from './staff-access.guard.js';
import type { StaffPrincipal } from './staff-principal.js';

class Open {
  list() {}
}
@AdminOnly()
class ClosedController {
  list() {}
}
class ClosedRoute {
  @AdminOnly()
  confirm() {}
  list() {}
}

class PaymentsRoute {
  @RequiresArea('payments')
  confirm() {}
}

const person = (role: StaffPrincipal['role'], areas: StaffPrincipal['areas'] = []): StaffPrincipal => ({ id: 'u', name: 'N', email: 'n@jebel.test', role, areas, language: 'en' });
function context(target: new () => object, method: string, user: StaffPrincipal | null): ExecutionContext {
  const handler = (target.prototype as Record<string, () => void>)[method]!;
  return {
    getHandler: () => handler,
    getClass: () => target,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}
const guard = new StaffAccessGuard(new Reflector());
const errorOf = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error instanceof ForbiddenException ? (error.getResponse() as { error: string }).error : 'other';
  }
  return 'allowed';
};

describe('StaffAccessGuard', () => {
  it('lets staff use ordinary routes with the password alone', () => {
    expect(errorOf(() => guard.canActivate(context(Open, 'list', person('staff'))))).toBe('allowed');
  });

  it('lets the CEO and staff through ordinary routes with the password alone: there is no second step', () => {
    expect(errorOf(() => guard.canActivate(context(Open, 'list', person('admin'))))).toBe('allowed');
    expect(errorOf(() => guard.canActivate(context(Open, 'list', person('staff'))))).toBe('allowed');
  });

  it('refuses staff on routes and controllers marked for the CEO, and lets the CEO in', () => {
    expect(errorOf(() => guard.canActivate(context(ClosedRoute, 'confirm', person('staff'))))).toBe('admin_only');
    expect(errorOf(() => guard.canActivate(context(ClosedController, 'list', person('staff'))))).toBe('admin_only');
    expect(errorOf(() => guard.canActivate(context(ClosedRoute, 'list', person('staff'))))).toBe('allowed');
    expect(errorOf(() => guard.canActivate(context(ClosedRoute, 'confirm', person('admin'))))).toBe('allowed');
    expect(errorOf(() => guard.canActivate(context(ClosedController, 'list', person('admin'))))).toBe('allowed');
  });

  it('lets staff through a route that needs an area only when the CEO switched it on for them', () => {
    expect(errorOf(() => guard.canActivate(context(PaymentsRoute, 'confirm', person('staff', ['customers']))))).toBe('no_access');
    expect(errorOf(() => guard.canActivate(context(PaymentsRoute, 'confirm', person('staff', ['customers', 'payments']))))).toBe('allowed');
    expect(errorOf(() => guard.canActivate(context(PaymentsRoute, 'confirm', person('admin'))))).toBe('allowed');
  });

  it('refuses a request with no signed-in person', () => {
    expect(guard.canActivate(context(Open, 'list', null))).toBe(false);
  });
});
