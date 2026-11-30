import { Injectable } from '@nestjs/common';
import { AuthenticationStorage, type SessionRecord, type SessionStore } from '@nestjs/authentication';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';

/** Dates and nulls the way the package wants them: optional fields absent (`undefined`), never `null`. */
const toRecord = (row: {
  id: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
  lastActiveAt: Date;
  mfa: string | null;
  metadata: Prisma.JsonValue | null;
}): SessionRecord => ({
  id: row.id,
  userId: row.userId,
  createdAt: row.createdAt,
  expiresAt: row.expiresAt,
  lastActiveAt: row.lastActiveAt,
  ...(row.mfa ? { mfa: row.mfa as 'pending' | 'verified' } : {}),
  ...(row.metadata ? { metadata: row.metadata as Record<string, unknown> } : {}),
});

/**
 * Where the staff sessions live: PostgreSQL, through Prisma. Registers itself as the source of the `sessions` contract of
 * the authentication package (the other contracts are not used: no tokens, links, OIDC or two-step codes).
 *
 * The package's rules decide how it is written: every method that must not race (touching a session, deleting one) is a
 * single conditional statement, never a read followed by a write. `test/auth-store.e2e-spec.ts` runs the package's own
 * contract suite against it, concurrent cases included.
 */
@Injectable()
export class StaffAuthStore implements SessionStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  // ── Sessions ──────────────────────────────────────────────────────────────────────────────────────────────────

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.prisma.staffSession.findUnique({ where: { id } });
    return row ? toRecord(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    // Dropping the sessions that already ended keeps the table small without a separate cleanup job.
    await this.prisma.staffSession.deleteMany({ where: { expiresAt: { lt: record.createdAt } } });
    await this.prisma.staffSession.create({
      data: {
        id: record.id,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        lastActiveAt: record.lastActiveAt,
        mfa: record.mfa ?? null,
        metadata: (record.metadata as Prisma.InputJsonValue | undefined) ?? Prisma.DbNull,
      },
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    // One conditional UPDATE: it never brings back a session that was just deleted, and never moves time backwards.
    await this.prisma.staffSession.updateMany({ where: { id, lastActiveAt: { lt: lastActiveAt } }, data: { lastActiveAt } });
  }

  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.staffSession.deleteMany({ where: { id } });
    return count > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.prisma.staffSession.findMany({ where: { userId } });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.staffSession.deleteMany({ where: { userId } });
  }
}
