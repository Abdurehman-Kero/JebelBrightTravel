import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../../database/prisma.service.js';

/** Probes for load balancers and uptime checks. Never rate limited, never cached. */
@Controller('health')
@Public()
@SkipThrottle()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /** Liveness: the process is up. Does not touch the database, so a database outage never restarts the API. */
  @Get()
  check() {
    return { status: 'ok' as const };
  }

  /** Readiness: the API can reach its database. Answers 503 when it cannot. */
  @Get('ready')
  async ready() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({ status: 'error', database: 'down' });
    }
    return { status: 'ok' as const, database: 'up' as const };
  }
}
