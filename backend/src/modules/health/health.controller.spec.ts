import { ServiceUnavailableException } from '@nestjs/common';
import type { PrismaService } from '../../database/prisma.service.js';
import { HealthController } from './health.controller.js';

/** A stand-in database whose raw query behaves as given; `queryRaw` lets a test see whether it was called. */
function databaseThat(behaviour: () => Promise<unknown>) {
  const queryRaw = vi.fn(behaviour);
  return { prisma: { $queryRaw: queryRaw } as unknown as PrismaService, queryRaw };
}

describe('HealthController', () => {
  it('reports ok without touching the database', () => {
    const { prisma, queryRaw } = databaseThat(async () => 1);
    expect(new HealthController(prisma).check()).toEqual({ status: 'ok' });
    expect(queryRaw).not.toHaveBeenCalled();
  });

  it('is ready when the database answers', async () => {
    const { prisma } = databaseThat(async () => [{ '?column?': 1 }]);
    await expect(new HealthController(prisma).ready()).resolves.toEqual({ status: 'ok', database: 'up' });
  });

  it('answers 503 when the database is down', async () => {
    const { prisma } = databaseThat(async () => {
      throw new Error('connection refused');
    });
    await expect(new HealthController(prisma).ready()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
