import { createHash, randomBytes, randomInt } from 'node:crypto';
import { PasswordHasher } from '@nestjs/authentication';
import {
  defaultStaffAreas,
  phoneSchema,
  staffAreaSchema,
  staffLanguageSchema,
  staffRoleSchema,
  staffRoles,
  type StaffArea,
  type StaffLanguage,
  type StaffRole,
} from '@jebel/shared';
import { z } from 'zod';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { generateTemporaryPassword, passwordProblems } from './password-policy.js';

export class StaffAdminError extends Error {
  constructor(
    readonly code: 'invalid' | 'exists' | 'not_found' | 'invite_invalid' | 'weak_password' | 'last_admin' | 'email_locked' | 'inactive',
    message: string,
    /** For `weak_password`: what is wrong with the password (see password-policy.ts). */
    readonly reasons: string[] = [],
  ) {
    super(message);
    this.name = 'StaffAdminError';
  }
}

const nameSchema = z.string().trim().min(2).max(120);
const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
// Each area once, whatever order the form sent them in.
const areasSchema = z
  .array(staffAreaSchema)
  .max(10)
  .transform((areas) => [...new Set(areas)]);

export const staffCreateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: staffRoleSchema.default('staff'),
  areas: areasSchema.default([...defaultStaffAreas]),
  language: staffLanguageSchema.default('en'),
  phone: phoneSchema.optional(),
});
export type CreateStaffInput = z.input<typeof staffCreateSchema>;

/** What an admin may change about a person (the email only while they have not chosen a password: it is where the invitation goes). */
export const staffUpdateSchema = z.object({
  name: nameSchema.optional(),
  email: emailSchema.optional(),
  role: staffRoleSchema.optional(),
  areas: areasSchema.optional(),
  language: staffLanguageSchema.optional(),
  active: z.boolean().optional(),
});
export type UpdateStaffInput = z.input<typeof staffUpdateSchema>;

/** How long the link in an invitation works. */
export const INVITE_DAYS = 7;
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
/** 256 random bits in a URL-safe word: impossible to guess, and only its hash is stored. */
const newToken = () => randomBytes(32).toString('base64url');

/** What an administrator sees of a person (never a hash or a secret). */
export type StaffSummary = {
  id: string;
  name: string;
  email: string;
  role: string;
  areas: string[];
  language: string;
  active: boolean;
  /** True once the person has chosen a password. */
  hasPassword: boolean;
  /** True while a working (not used, not expired) invitation link exists. */
  invitePending: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

/** An invitation as the API hands it on: the token goes into the link and is not stored anywhere else. */
export type Invitation = {
  user: { id: string; name: string; email: string; role: StaffRole; areas: StaffArea[]; language: StaffLanguage };
  token: string;
  expiresAt: Date;
};

/**
 * Looking after staff accounts. The `npm run staff` command (the first admin, lost phones) and the Settings screen of the
 * Staff Portal (adding people, choosing what each can open) both use this, so the rules live in one place.
 * - `invite`: an admin adds a person with a name and an email; they choose their own password through a one-time link
 *   (`acceptInvite`), so nobody else ever knows it. `reinvite` makes a new link (also how a forgotten password is reset).
 * - `create`: an account with a temporary password, for the command line only (the first admin).
 * Every action is written to the audit log; passwords, tokens and secrets never are.
 */
export class StaffAdmin {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly hasher: PasswordHasher = new PasswordHasher(),
    private readonly random: (max: number) => number = randomInt,
    /** Who did it, for the audit log: a staff user's id, or null for the command line. */
    private readonly actorId: string | null = null,
  ) {}

  private async find(email: string) {
    const user = await this.prisma.staffUser.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) throw new StaffAdminError('not_found', `No staff member has the email ${email}`);
    return user;
  }

  private async findById(id: string) {
    const user = await this.prisma.staffUser.findUnique({ where: { id } });
    if (!user) throw new StaffAdminError('not_found', 'No such staff member');
    return user;
  }

  /** The last active manager account must stay: without it nobody could confirm payments, edit the website or add staff. */
  private async assertNotLastCeo(user: { id: string; role: string; active: boolean }, what: string) {
    if (user.role !== 'admin' || !user.active) return;
    if ((await this.prisma.staffUser.count({ where: { role: 'admin', active: true } })) <= 1) {
      throw new StaffAdminError('last_admin', `This is the only active Super Admin account, so it cannot be ${what}. Make someone else the Super Admin first`);
    }
  }

  private audit(action: string, user: { id: string; email: string }, summary: Record<string, unknown> = {}) {
    return this.prisma.auditLog.create({
      data: { actorId: this.actorId, action, entity: 'staff_user', entityId: user.id, summary: { email: user.email, via: this.actorId ? 'portal' : 'command line', ...summary } },
    });
  }

  /** Makes a one-time link for this person, replacing any link they had that was not used yet. */
  private async issueInvite(user: { id: string }) {
    const token = newToken();
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 86_400_000);
    await this.prisma.$transaction([
      this.prisma.staffInvite.deleteMany({ where: { staffUserId: user.id, usedAt: null } }),
      this.prisma.staffInvite.create({ data: { staffUserId: user.id, tokenHash: hashToken(token), expiresAt, createdById: this.actorId } }),
    ]);
    return { token, expiresAt };
  }

  /**
   * Adds a person with no password and gives them a link to choose their own. Admins are added the same way as staff
   * (`role: 'admin'`): any admin can add another admin.
   */
  async invite(input: CreateStaffInput): Promise<Invitation> {
    const parsed = staffCreateSchema.safeParse(input);
    if (!parsed.success) throw new StaffAdminError('invalid', z.prettifyError(parsed.error));
    const { name, email, role, areas, language, phone } = parsed.data;
    if (await this.prisma.staffUser.findUnique({ where: { email } })) throw new StaffAdminError('exists', `A staff member with the email ${email} already exists`);

    const user = await this.prisma.staffUser.create({ data: { name, email, role, areas, language, phone: phone ?? null } });
    const { token, expiresAt } = await this.issueInvite(user);
    await this.audit('staff.invited', user, { role, areas });
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role, areas: user.areas, language: user.language }, token, expiresAt };
  }

  /** A new link for someone who lost the first one, or forgot their password. The old links stop working. */
  async reinvite(id: string): Promise<Invitation> {
    const user = await this.findById(id);
    if (!user.active) throw new StaffAdminError('inactive', 'This account is deactivated. Activate it first');
    const { token, expiresAt } = await this.issueInvite(user);
    await this.audit('staff.reinvited', user);
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role, areas: user.areas, language: user.language }, token, expiresAt };
  }

  /** What the invitation page shows, or null when the link is unknown, used, expired, or the account is deactivated. */
  async inviteInfo(token: string) {
    const invite = await this.prisma.staffInvite.findUnique({ where: { tokenHash: hashToken(token) }, include: { staffUser: true } });
    if (!invite || invite.usedAt || invite.expiresAt <= new Date() || !invite.staffUser.active) return null;
    const { name, email, role, areas, language } = invite.staffUser;
    return { name, email, role, areas, language };
  }

  /**
   * The person chooses their password with the link. The link is spent, other links and every session of the person end,
   * and a lock-out clears. A weak password is refused without spending the link, with the reasons.
   */
  async acceptInvite(token: string, password: string) {
    const invite = await this.prisma.staffInvite.findUnique({ where: { tokenHash: hashToken(token) }, include: { staffUser: true } });
    const now = new Date();
    if (!invite || invite.usedAt || invite.expiresAt <= now || !invite.staffUser.active) throw new StaffAdminError('invite_invalid', 'This link does not work any more');
    const user = invite.staffUser;

    const problems = passwordProblems(password, { email: user.email });
    if (problems.length > 0) throw new StaffAdminError('weak_password', 'This password is not acceptable', problems);
    const passwordHash = await this.hasher.hash(password);

    await this.prisma.$transaction(async (tx) => {
      // Claiming the link first makes a double click or a second tab lose: only one of them gets count 1.
      const claimed = await tx.staffInvite.updateMany({ where: { id: invite.id, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
      if (claimed.count !== 1) throw new StaffAdminError('invite_invalid', 'This link does not work any more');
      await tx.staffInvite.deleteMany({ where: { staffUserId: user.id, usedAt: null } });
      await tx.staffCredential.upsert({
        where: { staffUserId: user.id },
        update: { passwordHash, passwordChangedAt: now, mustChangePassword: false, failedAttempts: 0, lockedUntil: null },
        create: { staffUserId: user.id, passwordHash },
      });
      await tx.staffSession.deleteMany({ where: { userId: user.id } });
    });
    await this.audit('staff.password_chosen', user);
    return { user: { id: user.id, name: user.name, email: user.email } };
  }

  /**
   * Changes what a person is and may open: name, language, role (admin or staff), the areas switched on for them, active.
   * Rights apply at once (every request reads the person again). Deactivating ends their sessions. At least one active
   * admin always remains.
   */
  async update(id: string, input: UpdateStaffInput): Promise<StaffSummary> {
    const parsed = staffUpdateSchema.safeParse(input);
    if (!parsed.success) throw new StaffAdminError('invalid', z.prettifyError(parsed.error));
    const patch = parsed.data;
    const user = await this.prisma.staffUser.findUnique({ where: { id }, include: { credential: { select: { staffUserId: true } } } });
    if (!user) throw new StaffAdminError('not_found', 'No such staff member');

    if (patch.email !== undefined && patch.email !== user.email) {
      if (user.credential) throw new StaffAdminError('email_locked', 'The email cannot change once the person has chosen a password');
      if (await this.prisma.staffUser.findUnique({ where: { email: patch.email } })) throw new StaffAdminError('exists', `A staff member with the email ${patch.email} already exists`);
    }
    if (patch.role !== undefined && patch.role !== user.role) await this.assertNotLastCeo(user, 'made ordinary staff');
    if (patch.active === false && user.active) await this.assertNotLastCeo(user, 'deactivated');

    await this.prisma.$transaction([
      this.prisma.staffUser.update({ where: { id }, data: patch }),
      ...(patch.active === false ? [this.prisma.staffSession.deleteMany({ where: { userId: id } })] : []),
    ]);
    await this.audit('staff.access_changed', user, {
      ...(patch.role !== undefined && patch.role !== user.role ? { role: { from: user.role, to: patch.role } } : {}),
      ...(patch.areas !== undefined ? { areas: { from: user.areas, to: patch.areas } } : {}),
      ...(patch.active !== undefined && patch.active !== user.active ? { active: patch.active } : {}),
    });
    return (await this.list()).find((entry) => entry.id === id)!;
  }

  /** Makes an account with a temporary password (made here, or given with `password`, which must pass the password rules). For the command line: the first admin. */
  async create(input: CreateStaffInput, options: { password?: string } = {}) {
    const parsed = staffCreateSchema.safeParse(input);
    if (!parsed.success) throw new StaffAdminError('invalid', z.prettifyError(parsed.error));
    const { name, email, role, areas, language, phone } = parsed.data;
    if (await this.prisma.staffUser.findUnique({ where: { email } })) throw new StaffAdminError('exists', `A staff member with the email ${email} already exists`);

    const temporaryPassword = options.password ?? generateTemporaryPassword(this.random);
    if (options.password !== undefined) {
      const problems = passwordProblems(options.password, { email });
      if (problems.length > 0) throw new StaffAdminError('invalid', `That password is not acceptable (${problems.join(', ')})`);
    }
    const passwordHash = await this.hasher.hash(temporaryPassword);
    const user = await this.prisma.staffUser.create({
      data: { name, email, role, areas, language, phone: phone ?? null, credential: { create: { passwordHash, mustChangePassword: true } } },
    });
    await this.audit('staff.created', user, { role });
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, temporaryPassword };
  }

  /** A new temporary password; ends every session of the person, clears a lock-out, and makes them choose their own at the next sign-in. */
  async resetPassword(email: string) {
    const user = await this.find(email);
    const temporaryPassword = generateTemporaryPassword(this.random);
    const passwordHash = await this.hasher.hash(temporaryPassword);
    await this.prisma.$transaction([
      this.prisma.staffCredential.upsert({
        where: { staffUserId: user.id },
        update: { passwordHash, mustChangePassword: true, passwordChangedAt: new Date(), failedAttempts: 0, lockedUntil: null },
        create: { staffUserId: user.id, passwordHash, mustChangePassword: true },
      }),
      this.prisma.staffSession.deleteMany({ where: { userId: user.id } }),
    ]);
    await this.audit('staff.password_reset', user);
    return { user: { id: user.id, email: user.email }, temporaryPassword };
  }

  /**
   * Makes a person the manager (`admin`) or ordinary `staff` (the command line; the Staff Portal uses `update`). Their
   * sessions end so the change is clear at the next sign-in. The last active manager cannot be turned into staff.
   */
  async setRole(email: string, role: string) {
    const parsed = staffRoleSchema.safeParse(role);
    if (!parsed.success) throw new StaffAdminError('invalid', `The role must be one of: ${staffRoles.join(', ')}`);
    const user = await this.find(email);
    if (user.role === parsed.data) return { user: { id: user.id, email: user.email, role: user.role }, changed: false };
    await this.assertNotLastCeo(user, 'made ordinary staff');
    await this.prisma.$transaction([
      this.prisma.staffUser.update({ where: { id: user.id }, data: { role: parsed.data } }),
      this.prisma.staffSession.deleteMany({ where: { userId: user.id } }),
    ]);
    await this.audit('staff.role_changed', user, { from: user.role, to: parsed.data });
    return { user: { id: user.id, email: user.email, role: parsed.data }, changed: true };
  }

  /** Someone who leaves is deactivated, never deleted (their name stays on the history of the bookings they handled). Their sessions end at once. */
  async setActive(email: string, active: boolean) {
    const user = await this.find(email);
    if (!active) await this.assertNotLastCeo(user, 'deactivated');
    await this.prisma.$transaction([
      this.prisma.staffUser.update({ where: { id: user.id }, data: { active } }),
      ...(active ? [] : [this.prisma.staffSession.deleteMany({ where: { userId: user.id } })]),
    ]);
    await this.audit(active ? 'staff.activated' : 'staff.deactivated', user);
    return { user: { id: user.id, email: user.email, active } };
  }

  async list(): Promise<StaffSummary[]> {
    const rows = await this.prisma.staffUser.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        credential: { select: { mustChangePassword: true } },
        invites: { where: { usedAt: null, expiresAt: { gt: new Date() } }, select: { id: true } },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      areas: row.areas,
      language: row.language,
      active: row.active,
      hasPassword: row.credential !== null,
      invitePending: row.invites.length > 0,
      mustChangePassword: row.credential?.mustChangePassword ?? false,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
    }));
  }
}
