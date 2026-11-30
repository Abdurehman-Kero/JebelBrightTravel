import { createHash } from 'node:crypto';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import type { StaffRole } from '@jebel/shared';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const STAFF_ORIGIN = 'http://localhost:3100';

// ── Helpers ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The Cookie header value to send back, from a response that set the session cookie (supertest's jar skips Secure cookies over http). */
function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

describe('Staff sign-in (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let hasher: PasswordHasher;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;

  // A fresh API per test: the sign-in routes are rate limited per route, and each test starts from an empty database.
  beforeEach(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
    prisma = app.get(Prisma);
    hasher = app.get(PasswordHasher);
    server = app.getHttpServer();
    await emptyDatabase(prisma);
  });

  afterEach(async () => {
    await app.close();
  });

  async function createStaff(email: string, role: StaffRole, options: { active?: boolean } = {}) {
    const user = await prisma.staffUser.create({
      data: { name: `Test ${role}`, email, role, active: options.active ?? true, credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } },
    });
    return user;
  }
  const signIn = (email: string, password = PASSWORD) => request(server).post('/api/staff/auth/sign-in').send({ email, password });
  const me = (cookie: string) => request(server).get('/api/staff/auth/me').set('Cookie', cookie);

  it('keeps every route private unless it is marked public, and the health check stays open', async () => {
    await request(server).get('/api/staff/auth/me').expect(401);
    await request(server).get('/api/staff/auth/sessions').expect(401);
    await request(server).get('/api/health').expect(200);
  });

  it('signs in with a password, keeps the session in an httpOnly cookie, and signs out', async () => {
    const staff = await createStaff('staff@jebel.test', 'staff');

    const response = await signIn('Staff@Jebel.test ').expect(200); // email is trimmed and case-insensitive
    expect(response.body).toEqual({ user: { id: staff.id, name: staff.name, email: 'staff@jebel.test', role: 'staff', areas: ['customers', 'umrah_hajj', 'website'], language: 'en' } });
    expect(JSON.stringify(response.body)).not.toMatch(/password|hash|scrypt/i);

    const setCookie = (response.headers['set-cookie'] as unknown as string[]).find((cookie) => cookie.startsWith('__Host-sid='))!;
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/Secure/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    expect(setCookie).toMatch(/Path=\//i);
    expect(response.headers['cache-control']).toBe('no-store');

    // Only the hash of the cookie value is stored: a copy of the table cannot sign anyone in.
    const cookie = sessionCookie(response);
    const token = cookie.split('=')[1]!;
    const rows = await prisma.staffSession.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.id).toBe(createHash('sha256').update(token).digest('base64url'));
    expect(rows[0]!.id).not.toBe(token);
    expect((await prisma.staffUser.findUniqueOrThrow({ where: { id: staff.id } })).lastLoginAt).not.toBeNull();

    const profile = await me(cookie).expect(200);
    expect(profile.body.user.email).toBe('staff@jebel.test');
    expect(profile.body).not.toHaveProperty('mfa'); // there is no second step of any kind

    // A guarded route works with the password alone.
    const sessions = await request(server).get('/api/staff/auth/sessions').set('Cookie', cookie).expect(200);
    expect(sessions.body).toHaveLength(1);
    expect(sessions.body[0].current).toBe(true);

    await request(server).post('/api/staff/auth/sign-out').set('Cookie', cookie).expect(204);
    await me(cookie).expect(401);
    expect(await prisma.staffSession.count()).toBe(0);
  });

  it('answers a wrong password and an unknown email the same way, and never reveals which', async () => {
    await createStaff('staff@jebel.test', 'staff');
    const wrong = await signIn('staff@jebel.test', 'not the password').expect(401);
    const unknown = await signIn('nobody@jebel.test').expect(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body.error).toBe('invalid_credentials');
    expect(wrong.headers['set-cookie']).toBeUndefined();

    await request(server).post('/api/staff/auth/sign-in').send({ email: 'not-an-email', password: 'x' }).expect(400);
    await request(server).post('/api/staff/auth/sign-in').send({ email: 'staff@jebel.test' }).expect(400);
  });

  it('locks the account after five wrong passwords, even for the right one, until the lock ends', async () => {
    const staff = await createStaff('staff@jebel.test', 'staff');
    for (let i = 0; i < 5; i++) await signIn('staff@jebel.test', `wrong ${i}`).expect(401);

    const locked = await signIn('staff@jebel.test').expect(429); // the right password is refused while locked
    expect(locked.body.error).toBe('too_many_attempts');
    expect(locked.body.retryAfterSeconds).toBeGreaterThan(800);
    expect(locked.headers['set-cookie']).toBeUndefined();
    const credential = await prisma.staffCredential.findUniqueOrThrow({ where: { staffUserId: staff.id } });
    expect(credential.failedAttempts).toBe(5);
    expect(credential.lockedUntil).not.toBeNull();

    // The lock ends: the right password works and clears the count.
    await prisma.staffCredential.update({ where: { staffUserId: staff.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    await signIn('staff@jebel.test').expect(200);
    expect(await prisma.staffCredential.findUniqueOrThrow({ where: { staffUserId: staff.id } })).toMatchObject({ failedAttempts: 0, lockedUntil: null });
  });

  it('starts counting again after a lock has ended instead of locking on the next single mistake', async () => {
    const staff = await createStaff('staff@jebel.test', 'staff');
    await prisma.staffCredential.update({ where: { staffUserId: staff.id }, data: { failedAttempts: 5, lockedUntil: new Date(Date.now() - 1000) } });
    await signIn('staff@jebel.test', 'wrong').expect(401);
    expect(await prisma.staffCredential.findUniqueOrThrow({ where: { staffUserId: staff.id } })).toMatchObject({ failedAttempts: 1, lockedUntil: null });
    await signIn('staff@jebel.test').expect(200);
  });

  it('refuses a deactivated person, and ends the session of one who is deactivated while signed in', async () => {
    const staff = await createStaff('staff@jebel.test', 'staff');
    await createStaff('gone@jebel.test', 'staff', { active: false });
    await signIn('gone@jebel.test').expect(401);

    const cookie = sessionCookie(await signIn('staff@jebel.test').expect(200));
    await me(cookie).expect(200);
    await prisma.staffUser.update({ where: { id: staff.id }, data: { active: false } });
    await me(cookie).expect(401);
  });

  it('opens the portal with the password alone for everyone, the CEO included: no code, no authenticator, and no routes for one', async () => {
    await createStaff('staff@jebel.test', 'staff');
    await createStaff('ceo@jebel.test', 'admin');
    for (const [email, role] of [['staff@jebel.test', 'staff'], ['ceo@jebel.test', 'admin']] as const) {
      const response = await signIn(email).expect(200);
      expect(response.body).not.toHaveProperty('mfa');
      const cookie = sessionCookie(response);
      await request(server).get('/api/staff/auth/sessions').set('Cookie', cookie).expect(200);
      const profile = await request(server).get('/api/staff/auth/me').set('Cookie', cookie).expect(200);
      expect(profile.body.user.role).toBe(role);
      expect(profile.body).not.toHaveProperty('mfa');
      for (const path of ['enroll', 'confirm', 'replace', 'verify']) await request(server).post(`/api/staff/auth/mfa/${path}`).set('Cookie', cookie).send({}).expect(404);
    }
  });

  it('lets someone sign out everywhere and then lists no sessions', async () => {
    await createStaff('staff@jebel.test', 'staff');
    const one = sessionCookie(await signIn('staff@jebel.test').expect(200));
    const two = sessionCookie(await signIn('staff@jebel.test').expect(200));
    expect((await request(server).get('/api/staff/auth/sessions').set('Cookie', one).expect(200)).body).toHaveLength(2);

    await request(server).post('/api/staff/auth/sign-out-everywhere').set('Cookie', one).expect(204);
    await me(one).expect(401);
    await me(two).expect(401);
    expect(await prisma.staffSession.count()).toBe(0);
  });

  it('refuses a state-changing request from another website, but not from the Staff Portal', async () => {
    await createStaff('staff@jebel.test', 'staff');
    const cookie = sessionCookie(await signIn('staff@jebel.test').expect(200));

    await request(server).post('/api/staff/auth/sign-out-everywhere').set('Cookie', cookie).set('Origin', 'https://evil.example').expect(403);
    await me(cookie).expect(200); // still signed in: the forged request did nothing
    // Signing in from another website is refused too (it would sign the visitor in to the attacker's account).
    await request(server).post('/api/staff/auth/sign-in').set('Origin', 'https://evil.example').send({ email: 'staff@jebel.test', password: PASSWORD }).expect(403);

    await request(server).post('/api/staff/auth/sign-out-everywhere').set('Cookie', cookie).set('Origin', STAFF_ORIGIN).expect(204);
  });

  it('lets the Staff Portal send the cookie across origins, and no other website', async () => {
    const staff = await request(server).options('/api/staff/auth/sign-in').set('Origin', STAFF_ORIGIN).set('Access-Control-Request-Method', 'POST');
    expect(staff.headers['access-control-allow-origin']).toBe(STAFF_ORIGIN);
    expect(staff.headers['access-control-allow-credentials']).toBe('true');

    const site = await request(server).options('/api/health').set('Origin', 'http://localhost:3000').set('Access-Control-Request-Method', 'GET');
    expect(site.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(site.headers['access-control-allow-credentials']).toBeUndefined();

    const evil = await request(server).options('/api/staff/auth/sign-in').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
  });
});
