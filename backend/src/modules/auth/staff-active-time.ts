import { Injectable, Logger, type CallHandler, type ExecutionContext, type NestInterceptor } from '@nestjs/common';
import { addisDate } from '../../common/addis-day.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from './staff-principal.js';

/** Two requests this close together mean the person kept working in between, so that time counts. A longer pause does not. */
export const ACTIVE_GAP_SECONDS = 15 * 60;
/** Requests closer than this to the last one that was written are not written again (a page makes several at once). */
const WRITE_EVERY_SECONDS = 30;

/**
 * How long each staff member worked in the portal today (the dashboard's "Active time"), counted from the requests they make: nothing runs in
 * their browser. One statement, so requests arriving together cannot count the same time twice. It never fails a request.
 */
@Injectable()
export class StaffActiveTime {
  private readonly logger = new Logger(StaffActiveTime.name);

  constructor(private readonly prisma: PrismaService) {}

  async seen(staffUserId: string, now: Date = new Date()): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        INSERT INTO "staff_activity_days" AS d ("staffUserId", "day", "activeSeconds", "lastSeenAt")
        VALUES (${staffUserId}::uuid, ${addisDate(now)}::date, 0, ${now})
        ON CONFLICT ("staffUserId", "day") DO UPDATE SET
          "activeSeconds" = d."activeSeconds" + CASE
            WHEN EXCLUDED."lastSeenAt" - d."lastSeenAt" <= make_interval(secs => ${ACTIVE_GAP_SECONDS}::double precision)
            THEN round(extract(epoch FROM (EXCLUDED."lastSeenAt" - d."lastSeenAt")))::int
            ELSE 0 END,
          "lastSeenAt" = EXCLUDED."lastSeenAt"
        WHERE d."lastSeenAt" <= EXCLUDED."lastSeenAt" - make_interval(secs => ${WRITE_EVERY_SECONDS}::double precision)`;
    } catch (error) {
      this.logger.warn(`Could not record the active time: ${(error as Error).message}`);
    }
  }
}

/** The Chat screen reads on a timer while it is open (new messages, the badge): that is a page left open, not work, so those reads do not count. */
export const isChatPoll = (request: { method?: string; url?: string }) => request.method === 'GET' && (request.url ?? '').includes('/staff/chat/');

/** Every request of a signed-in person counts. It does not wait for the write, so no screen gets slower. */
@Injectable()
export class StaffActiveTimeInterceptor implements NestInterceptor {
  constructor(private readonly activeTime: StaffActiveTime) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest<{ user?: StaffPrincipal | null; method?: string; url?: string }>();
    if (request.user && !isChatPoll(request)) void this.activeTime.seen(request.user.id);
    return next.handle();
  }
}
