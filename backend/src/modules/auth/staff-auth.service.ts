import { BadRequestException, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, SessionService, SignInService } from '@nestjs/authentication';
import { PrismaService } from '../../database/prisma.service.js';
import { passwordProblems } from './password-policy.js';
import type { StaffPrincipal } from './staff-principal.js';

/** Wrong passwords in a row that lock the account, and for how long (docs/plan/05-architecture.md: lock-out after repeated failures). */
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCK_SECONDS = 15 * 60;

const toPrincipal = (user: { id: string; name: string; email: string; role: StaffPrincipal['role']; areas: StaffPrincipal['areas']; language: StaffPrincipal['language'] }): StaffPrincipal => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  areas: user.areas,
  language: user.language,
});

@Injectable()
export class StaffAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
    private readonly signInService: SignInService,
    private readonly sessions: SessionService,
  ) {}

  /** Checks the email and password and starts the session. Every wrong answer is the same 401, whether or not the account exists. */
  async signInWithPassword(email: string, password: string): Promise<{ user: StaffPrincipal }> {
    const staff = await this.prisma.staffUser.findUnique({ where: { email }, include: { credential: true } });
    const credential = staff?.active ? staff.credential : null;
    const lockedUntil = credential?.lockedUntil;
    const locked = !!lockedUntil && lockedUntil.getTime() > Date.now();

    // Always spend the hashing time (an unknown or locked account is checked against a dummy hash) so the answer's
    // speed does not tell which accounts exist.
    const valid = await this.hasher.verify(password, locked ? undefined : credential?.passwordHash);

    if (locked && lockedUntil) this.refuseLocked(lockedUntil);
    if (!valid || !staff || !credential) {
      if (staff && credential) await this.recordFailure(staff.id);
      throw new UnauthorizedException({ statusCode: 401, error: 'invalid_credentials', message: 'Wrong email or password' });
    }

    await this.prisma.$transaction([
      this.prisma.staffCredential.update({
        where: { staffUserId: staff.id },
        data: {
          failedAttempts: 0,
          lockedUntil: null,
          // A hash made with weaker settings than today's is replaced while the plain password is at hand.
          ...(this.hasher.needsRehash(credential.passwordHash) ? { passwordHash: await this.hasher.hash(password), passwordChangedAt: new Date() } : {}),
        },
      }),
      this.prisma.staffUser.update({ where: { id: staff.id }, data: { lastLoginAt: new Date() } }),
    ]);

    await this.signInService.signIn(staff.id, { method: 'password' });
    return { user: toPrincipal(staff) };
  }

  private refuseLocked(lockedUntil: Date): never {
    const retryAfter = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 1000));
    throw new HttpException(
      { statusCode: 429, error: 'too_many_attempts', message: 'Too many wrong passwords. Try again later.', retryAfterSeconds: retryAfter },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  /** True while the password was chosen by someone else (a new or reset account): the portal makes the person pick their own first. */
  async mustChangePassword(userId: string): Promise<boolean> {
    const credential = await this.prisma.staffCredential.findUnique({ where: { staffUserId: userId }, select: { mustChangePassword: true } });
    return credential?.mustChangePassword ?? false;
  }

  /**
   * Changing the password needs the current one again (so a borrowed, unlocked browser cannot take the account over), counts
   * wrong tries like the sign-in does, and applies the password rules. Afterwards every other browser of the person is signed
   * out and this one gets a new session id (a change of privilege).
   */
  async changePassword(user: StaffPrincipal, currentSessionId: string, currentPassword: string, newPassword: string) {
    const credential = await this.prisma.staffCredential.findUnique({ where: { staffUserId: user.id } });
    const lockedUntil = credential?.lockedUntil;
    const locked = !!lockedUntil && lockedUntil.getTime() > Date.now();
    const valid = await this.hasher.verify(currentPassword, locked ? undefined : credential?.passwordHash);
    if (locked && lockedUntil) this.refuseLocked(lockedUntil);
    if (!valid || !credential) {
      if (credential) await this.recordFailure(user.id);
      throw new UnauthorizedException({ statusCode: 401, error: 'invalid_credentials', message: 'The current password is wrong' });
    }

    const problems = passwordProblems(newPassword, { email: user.email, current: currentPassword });
    if (problems.length > 0) throw new BadRequestException({ statusCode: 400, error: 'weak_password', reasons: problems, message: 'This password is not acceptable' });

    await this.prisma.staffCredential.update({
      where: { staffUserId: user.id },
      data: { passwordHash: await this.hasher.hash(newPassword), passwordChangedAt: new Date(), mustChangePassword: false, failedAttempts: 0, lockedUntil: null },
    });
    await this.sessions.revokeAll(user.id, { except: currentSessionId });
    await this.signInService.rotateSession();
  }

  /** One conditional UPDATE, so parallel wrong passwords cannot slip past the limit. A lock that has ended starts the count again. */
  private async recordFailure(staffUserId: string) {
    await this.prisma.$executeRaw`
      UPDATE "staff_credentials" SET
        "failedAttempts" = (CASE WHEN "lockedUntil" IS NOT NULL AND "lockedUntil" <= now() THEN 0 ELSE "failedAttempts" END) + 1,
        "lockedUntil" = CASE
          WHEN (CASE WHEN "lockedUntil" IS NOT NULL AND "lockedUntil" <= now() THEN 0 ELSE "failedAttempts" END) + 1 >= ${MAX_FAILED_ATTEMPTS}
          THEN now() + make_interval(secs => ${LOCK_SECONDS})
          ELSE NULL END
      WHERE "staffUserId" = ${staffUserId}::uuid`;
  }
}
