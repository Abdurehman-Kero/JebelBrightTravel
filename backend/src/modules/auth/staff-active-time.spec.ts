import { describe, expect, it, vi } from 'vitest';
import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { StaffActiveTimeInterceptor, isChatPoll, type StaffActiveTime } from './staff-active-time.js';

const context = (request: object) => ({ switchToHttp: () => ({ getRequest: () => request }) }) as unknown as ExecutionContext;
const next = { handle: () => 'next' } as unknown as CallHandler;

describe('what counts as working time', () => {
  it('does not count the Chat screen reading on a timer, but counts sending a message and every other screen', () => {
    expect(isChatPoll({ method: 'GET', url: '/api/staff/chat/people' })).toBe(true);
    expect(isChatPoll({ method: 'GET', url: '/api/staff/chat/unread' })).toBe(true);
    expect(isChatPoll({ method: 'GET', url: '/api/staff/chat/people/abc/messages' })).toBe(true);
    expect(isChatPoll({ method: 'POST', url: '/api/staff/chat/people/abc/messages' })).toBe(false);
    expect(isChatPoll({ method: 'GET', url: '/api/staff/bookings' })).toBe(false);
  });

  it('records a signed-in person\'s request, except a chat read, and nothing for nobody', () => {
    const seen = vi.fn().mockResolvedValue(undefined);
    const interceptor = new StaffActiveTimeInterceptor({ seen } as unknown as StaffActiveTime);
    expect(interceptor.intercept(context({ user: { id: 'u1' }, method: 'GET', url: '/api/staff/bookings' }), next)).toBe('next');
    interceptor.intercept(context({ user: { id: 'u1' }, method: 'GET', url: '/api/staff/chat/people' }), next);
    interceptor.intercept(context({ user: null, method: 'GET', url: '/api/health' }), next);
    expect(seen).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenCalledWith('u1');
  });
});
