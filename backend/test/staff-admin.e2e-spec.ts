import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { runStaffCli } from '../src/cli/staff-cli.js';
import { StaffAdmin } from '../src/modules/auth/staff-admin.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const GOOD = 'correct horse battery staple';

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

describe('Staff accounts: the command, password change, reset, deactivation (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let admin: StaffAdmin;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;

  beforeEach(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
    prisma = app.get(Prisma);
    server = app.getHttpServer();
    await emptyDatabase(prisma);
    // A light password setting keeps these tests quick; the API checks any hash by the settings written in it.
    admin = new StaffAdmin(prisma, new PasswordHasher({ logN: 12 }));
  });

  afterEach(async () => {
    await app.close();
  });

  /** Runs a command like the terminal does and returns what it printed. */
  async function cli(...argv: string[]) {
    const lines: string[] = [];
    const code = await runStaffCli(argv, admin, (line) => lines.push(line));
    return { code, text: lines.join('\n') };
  }
  const temporaryPasswordIn = (text: string) => /Temporary password \(shown only now\): (\S+)/.exec(text)?.[1] ?? '';
  const signIn = (email: string, password: string) => request(server).post('/api/staff/auth/sign-in').send({ email, password });
  const me = (cookie: string) => request(server).get('/api/staff/auth/me').set('Cookie', cookie);

  describe('npm run staff', () => {
    it('makes the first CEO account with a temporary password, shown once and never stored or logged', async () => {
      expect((await cli('list')).text).toContain('No staff yet');

      const created = await cli('create', '--email', 'Owner@Jebel.Test', '--name', 'Kero Owner', '--role', 'admin');
      expect(created.code).toBe(0);
      expect(created.text).toContain('Created Kero Owner <owner@jebel.test> (manager / admin).');
      const temporary = temporaryPasswordIn(created.text);
      expect(temporary).toMatch(/^[A-Za-z2-9]{4}(-[A-Za-z2-9]{4}){3}$/);

      const credential = await prisma.staffCredential.findFirstOrThrow();
      expect(credential.passwordHash).toMatch(/^\$scrypt\$/);
      expect(credential.passwordHash).not.toContain(temporary);
      expect(credential.mustChangePassword).toBe(true);

      const log = await prisma.auditLog.findFirstOrThrow({ where: { action: 'staff.created' } });
      expect(log.actorId).toBeNull();
      expect(JSON.stringify(log)).not.toContain(temporary);
      expect(log.summary).toMatchObject({ email: 'owner@jebel.test', via: 'command line' });

      expect((await cli('list')).text).toMatch(/owner@jebel\.test\s+manager \(admin\)\s+active, must change password/);
    });

    it('refuses what makes no sense, and says why', async () => {
      await cli('create', '--email', 'a@jebel.test', '--name', 'Aster Tadesse', '--role', 'staff');
      expect((await cli('create', '--email', 'a@jebel.test', '--name', 'Aster Again', '--role', 'staff')).text).toContain('already exists');
      expect((await cli('create', '--email', 'a@jebel.test', '--name', 'Aster Again', '--role', 'staff')).code).toBe(1);
      expect((await cli('create', '--email', 'b@jebel.test', '--name', 'Bekele', '--role', 'boss')).code).toBe(1);
      expect((await cli('create', '--email', 'not-an-email', '--name', 'Bekele', '--role', 'staff')).code).toBe(1);
      expect((await cli('create', '--email', 'c@jebel.test', '--name', 'Chala', '--role', '')).code).toBe(2); // role missing
      expect((await cli('reset-password', '--email', 'nobody@jebel.test')).text).toContain('No staff member has the email');
      expect((await cli('frobnicate')).code).toBe(2);
      expect((await cli('create', '--nope')).code).toBe(2);
      expect(await prisma.staffUser.count()).toBe(1);
    });

    it('lets the new person sign in with the temporary password, and then they must choose their own', async () => {
      const temporary = temporaryPasswordIn((await cli('create', '--email', 'sales@jebel.test', '--name', 'Sara Sales', '--role', 'staff')).text);
      const response = await signIn('sales@jebel.test', temporary).expect(200);
      const profile = await me(sessionCookie(response)).expect(200);
      expect(profile.body.mustChangePassword).toBe(true);
    });
  });

  describe('the two roles', () => {
    it('makes someone the CEO or ordinary staff, ends their sessions, writes the audit log, and keeps the last CEO', async () => {
      await cli('create', '--email', 'owner@jebel.test', '--name', 'Kero Owner', '--role', 'admin');
      const temporary = temporaryPasswordIn((await cli('create', '--email', 'sara@jebel.test', '--name', 'Sara Sales', '--role', 'staff')).text);
      const cookie = sessionCookie(await signIn('sara@jebel.test', temporary).expect(200));
      expect((await me(cookie).expect(200)).body.user.role).toBe('staff');

      const promoted = await cli('set-role', '--email', 'sara@jebel.test', '--role', 'admin');
      expect(promoted.code).toBe(0);
      expect(promoted.text).toContain('is now the manager');
      await me(cookie).expect(401); // the old session ended, the new role applies at the next sign-in
      expect((await prisma.staffUser.findUniqueOrThrow({ where: { email: 'sara@jebel.test' } })).role).toBe('admin');
      expect((await prisma.auditLog.findFirstOrThrow({ where: { action: 'staff.role_changed' } })).summary).toMatchObject({ from: 'staff', to: 'admin' });

      expect((await cli('set-role', '--email', 'sara@jebel.test', '--role', 'admin')).text).toContain('already has that role');
      expect((await cli('set-role', '--email', 'sara@jebel.test', '--role', 'boss')).code).toBe(1);
      expect((await cli('set-role', '--email', 'sara@jebel.test')).code).toBe(2);

      // Two CEOs: one may step down. The last one cannot be demoted or deactivated.
      expect((await cli('set-role', '--email', 'sara@jebel.test', '--role', 'staff')).code).toBe(0);
      const demote = await cli('set-role', '--email', 'owner@jebel.test', '--role', 'staff');
      expect(demote.code).toBe(1);
      expect(demote.text).toContain('only active manager');
      expect((await cli('deactivate', '--email', 'owner@jebel.test')).code).toBe(1);
      expect((await prisma.staffUser.findUniqueOrThrow({ where: { email: 'owner@jebel.test' } })).active).toBe(true);
    });
  });

  describe('changing the password', () => {
    async function signedInSales() {
      const temporary = temporaryPasswordIn((await cli('create', '--email', 'sales@jebel.test', '--name', 'Sara Sales', '--role', 'staff')).text);
      const cookie = sessionCookie(await signIn('sales@jebel.test', temporary).expect(200));
      return { temporary, cookie };
    }
    const change = (cookie: string, currentPassword: string, newPassword: string) =>
      request(server).post('/api/staff/auth/password/change').set('Cookie', cookie).send({ currentPassword, newPassword });

    it('needs a signed-in person, and the current password again', async () => {
      await request(server).post('/api/staff/auth/password/change').send({ currentPassword: 'a', newPassword: GOOD }).expect(401);
      const { cookie } = await signedInSales();
      const wrong = await change(cookie, 'not the password', GOOD).expect(401);
      expect(wrong.body.error).toBe('invalid_credentials');
      // A wrong current password counts like a wrong sign-in, so the screen cannot be used to guess the password.
      expect((await prisma.staffCredential.findFirstOrThrow()).failedAttempts).toBe(1);
    });

    it('applies the password rules and names every problem', async () => {
      const { temporary, cookie } = await signedInSales();
      const weak = await change(cookie, temporary, 'password123').expect(400);
      expect(weak.body.error).toBe('weak_password');
      expect(weak.body.reasons).toEqual(['common']);
      expect((await change(cookie, temporary, 'short').expect(400)).body.reasons).toContain('too_short');
      expect((await change(cookie, temporary, 'sarasales-2026!').expect(400)).body.reasons).toContain('contains_email'); // sales@... holds "sales"
      expect((await change(cookie, temporary, temporary).expect(400)).body.reasons).toContain('same_as_current');
      expect((await prisma.staffCredential.findFirstOrThrow()).mustChangePassword).toBe(true); // nothing changed
    });

    it('replaces the password, signs out every other browser, and keeps this one signed in on a new session id', async () => {
      const { temporary, cookie } = await signedInSales();
      const other = sessionCookie(await signIn('sales@jebel.test', temporary).expect(200));
      expect(await prisma.staffSession.count()).toBe(2);

      const changed = await change(cookie, temporary, GOOD).expect(204);
      const fresh = sessionCookie(changed);
      expect(fresh).not.toBe(cookie);

      await me(other).expect(401); // the other browser is signed out
      await me(cookie).expect(401); // the old session id is gone
      const profile = await me(fresh).expect(200);
      expect(profile.body.mustChangePassword).toBe(false);
      expect(await prisma.staffSession.count()).toBe(1);

      await signIn('sales@jebel.test', temporary).expect(401); // the temporary password no longer works
      await signIn('sales@jebel.test', GOOD).expect(200);
    });
  });

  describe('looking after an account', () => {
    it('gives a new temporary password, ends sessions, clears a lock-out, and makes the person choose again', async () => {
      await prisma.staffUser.create({ data: { name: 'Sara', email: 'sales@jebel.test', role: 'staff', credential: { create: { passwordHash: await new PasswordHasher({ logN: 12 }).hash(GOOD) } } } });
      const cookie = sessionCookie(await signIn('sales@jebel.test', GOOD).expect(200));
      await prisma.staffCredential.updateMany({ data: { failedAttempts: 5, lockedUntil: new Date(Date.now() + 600_000) } });

      const reset = await cli('reset-password', '--email', 'sales@jebel.test');
      expect(reset.code).toBe(0);
      const temporary = temporaryPasswordIn(reset.text);

      await me(cookie).expect(401);
      await signIn('sales@jebel.test', GOOD).expect(401); // the old password is gone
      const response = await signIn('sales@jebel.test', temporary).expect(200); // and the lock is gone
      expect((await me(sessionCookie(response)).expect(200)).body.mustChangePassword).toBe(true);
      expect(await prisma.auditLog.count({ where: { action: 'staff.password_reset' } })).toBe(1);
    });

    it('deactivates at once and activates again', async () => {
      await prisma.staffUser.create({ data: { name: 'Sara', email: 'sales@jebel.test', role: 'staff', credential: { create: { passwordHash: await new PasswordHasher({ logN: 12 }).hash(GOOD) } } } });
      const cookie = sessionCookie(await signIn('sales@jebel.test', GOOD).expect(200));

      expect((await cli('deactivate', '--email', 'sales@jebel.test')).text).toContain('is now deactivated');
      await me(cookie).expect(401);
      await signIn('sales@jebel.test', GOOD).expect(401);
      expect((await cli('list')).text).toContain('DEACTIVATED');

      expect((await cli('activate', '--email', 'sales@jebel.test')).text).toContain('is now active');
      await signIn('sales@jebel.test', GOOD).expect(200);
      expect(await prisma.auditLog.findMany({ select: { action: true }, orderBy: { createdAt: 'asc' } })).toEqual([{ action: 'staff.deactivated' }, { action: 'staff.activated' }]);
    });
  });
});
