import { createHash } from 'node:crypto';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import request from 'supertest';
import type { StaffRole } from '@jebel/shared';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const NEW_PASSWORD = 'purple-tractor-sunrise-42';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}
const tokenOf = (link: string) => /\/invite\/([A-Za-z0-9_-]{43})(\?|$)/.exec(link)?.[1] ?? '';

describe('Adding staff and choosing what each can open (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  const send = vi.fn();

  /** Starts the API. With `smtp` an SMTP_URL is set (the sender itself is replaced by `send`, so nothing leaves the machine). */
  async function start(options: { smtp?: boolean } = {}) {
    if (options.smtp) process.env.SMTP_URL = 'smtp://user:pass@127.0.0.1:2525';
    else delete process.env.SMTP_URL;
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Mailer)
      .useValue({ send })
      .compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
    prisma = app.get(Prisma);
    server = app.getHttpServer();
    await emptyDatabase(prisma);
  }

  beforeEach(() => {
    send.mockReset();
    send.mockResolvedValue({ messageId: '<x@y>', accepted: [], attempts: 1 });
  });
  afterEach(async () => {
    delete process.env.SMTP_URL;
    await app.close();
  });

  async function createPerson(email: string, role: StaffRole, extra: { areas?: ('customers' | 'umrah_hajj' | 'payments' | 'website' | 'reports')[] } = {}) {
    return prisma.staffUser.create({ data: { name: `Test ${role}`, email, role, ...extra, credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
  }
  const signIn = (email: string, password = PASSWORD) => request(server).post('/api/staff/auth/sign-in').send({ email, password });
  const cookieFor = async (email: string, password = PASSWORD) => sessionCookie(await signIn(email, password).expect(200));
  const as = (cookie: string) => ({
    get: (path: string) => request(server).get(path).set('Cookie', cookie),
    post: (path: string) => request(server).post(path).set('Cookie', cookie),
    patch: (path: string) => request(server).patch(path).set('Cookie', cookie),
  });
  const me = (cookie: string) => as(cookie).get('/api/staff/auth/me');
  /** An admin adds a person; returns the answer. */
  const add = (cookie: string, body: Record<string, unknown>) => as(cookie).post('/api/staff/admin/staff').send(body);

  describe('who may use it', () => {
    it('is for admins only: nobody signed in gets 401, staff get 403 admin_only, an admin gets the list', async () => {
      await start();
      const boss = await createPerson('ceo@jebel.test', 'admin');
      const worker = await createPerson('staff@jebel.test', 'staff');
      await request(server).get('/api/staff/admin/staff').expect(401);

      const staffCookie = await cookieFor('staff@jebel.test');
      for (const response of [
        await as(staffCookie).get('/api/staff/admin/staff'),
        await add(staffCookie, { name: 'Another One', email: 'x@jebel.test' }),
        await as(staffCookie).patch(`/api/staff/admin/staff/${boss.id}`).send({ role: 'staff' }),
        await as(staffCookie).post(`/api/staff/admin/staff/${worker.id}/invite`),
      ]) {
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('admin_only');
      }

      const list = await as(await cookieFor('ceo@jebel.test')).get('/api/staff/admin/staff').expect(200);
      expect(list.body.map((person: { email: string }) => person.email)).toEqual(['ceo@jebel.test', 'staff@jebel.test']);
      expect(JSON.stringify(list.body)).not.toMatch(/passwordHash|scrypt/);
    });
  });

  describe('adding a person', () => {
    it('takes a name and an email, gives staff the default access, and makes a one-time link instead of a password', async () => {
      await start();
      const boss = await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');

      const added = await add(cookie, { name: '  Selam Tesfaye ', email: ' Selam@Jebel.Test ', language: 'am' }).expect(201);
      expect(added.body.user).toMatchObject({
        name: 'Selam Tesfaye',
        email: 'selam@jebel.test',
        role: 'staff',
        areas: ['customers', 'umrah_hajj', 'website'], // the default: the daily work and the website's content, not money or reports
        language: 'am',
        active: true,
        hasPassword: false,
        invitePending: true,
      });
      const link: string = added.body.invite.link;
      expect(link).toMatch(/^http:\/\/localhost:3100\/invite\/[A-Za-z0-9_-]{43}\?lang=am$/);
      expect(added.body.invite).toMatchObject({ emailed: false, emailProblem: 'not_configured' }); // no SMTP in this run

      // Only a hash of the token is stored; nothing else keeps the link; there is no password to guess.
      const token = tokenOf(link);
      const invite = await prisma.staffInvite.findFirstOrThrow();
      expect(invite.tokenHash).toBe(createHash('sha256').update(token).digest('hex'));
      expect(JSON.stringify(invite)).not.toContain(token);
      expect(await prisma.staffCredential.count({ where: { staffUserId: added.body.user.id } })).toBe(0);
      expect(invite.createdById).toBe(boss.id);
      const log = await prisma.auditLog.findFirstOrThrow({ where: { action: 'staff.invited' } });
      expect(log.actorId).toBe(boss.id);
      expect(JSON.stringify(log)).not.toContain(token);
      await signIn('selam@jebel.test', 'anything at all').expect(401);
      expect(send).not.toHaveBeenCalled();
    });

    it('lets the admin choose the areas, and refuses areas that do not exist or that cannot be handed out', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      const added = await add(cookie, { name: 'Selam Tesfaye', email: 'selam@jebel.test', areas: ['payments', 'reports', 'payments'] }).expect(201);
      expect(added.body.user.areas).toEqual(['payments', 'reports']);
      expect((await add(cookie, { name: 'Bad Areas', email: 'bad@jebel.test', areas: ['settings'] })).status).toBe(400);
      expect((await add(cookie, { name: 'Bad Areas', email: 'bad@jebel.test', areas: ['everything'] })).status).toBe(400);
      expect((await add(cookie, { name: 'No Email', email: 'not-an-email' })).status).toBe(400);
      expect((await add(cookie, { name: 'Selam Again', email: 'SELAM@jebel.test' })).status).toBe(409);
      expect(await prisma.staffUser.count()).toBe(2);
    });

    it('emails the link, in the chosen language, with the description of what the account can open', async () => {
      await start({ smtp: true });
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');

      const added = await add(cookie, { name: 'Selam Tesfaye', email: 'selam@jebel.test', language: 'am', areas: ['customers', 'payments'] }).expect(201);
      expect(added.body.invite.emailed).toBe(true);
      expect(added.body.invite.emailProblem).toBeUndefined();
      // The link travels only in the email: the admin's screen never gets a key to someone else's account.
      expect(added.body.invite.link).toBeUndefined();
      expect(JSON.stringify(added.body)).not.toContain('/invite/');
      expect(send).toHaveBeenCalledTimes(1);
      const message = send.mock.calls[0]![0] as { to: { name: string; address: string }; subject: string; text: string; html: string };
      expect(message.to).toEqual({ name: 'Selam Tesfaye', address: 'selam@jebel.test' });
      const link = /http:\/\/localhost:3100\/invite\/[A-Za-z0-9_-]{43}\?lang=am/.exec(message.text)![0];
      const emailedToken = tokenOf(link);
      expect((await prisma.staffInvite.findFirstOrThrow()).tokenHash).toBe(createHash('sha256').update(emailedToken).digest('hex'));
      for (const body of [message.text, message.html]) {
        expect(body).toContain(link);
        expect(body).toContain('ደንበኞች'); // Customers, in Amharic
        expect(body).toContain('ክፍያዎች'); // Payments
        expect(body).not.toContain('ሪፖርቶች'); // Reports: not given
      }
      expect(message.text).toContain('ሠራተኛ'); // the role: Staff
    });

    it('emails a new link when the admin asks for one, and the old link stops working', async () => {
      await start({ smtp: true });
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      const added = await add(cookie, { name: 'Selam Tesfaye', email: 'selam@jebel.test' }).expect(201);
      const resent = await request(server).post(`/api/staff/admin/staff/${added.body.user.id}/invite`).set('Cookie', cookie).expect(200);
      expect(resent.body.invite).toMatchObject({ emailed: true });
      expect(resent.body.invite.link).toBeUndefined();
      expect(send).toHaveBeenCalledTimes(2);
      const links = send.mock.calls.map((call) => /\/invite\/([A-Za-z0-9_-]{43})/.exec((call[0] as { text: string }).text)![1]!);
      expect(links[0]).not.toBe(links[1]);
      await request(server).get(`/api/staff/auth/invite/${links[0]}`).expect(404);
      await request(server).get(`/api/staff/auth/invite/${links[1]}`).expect(200);
    });

    it('still returns the link when the email cannot be sent, so the admin can pass it on by hand', async () => {
      await start({ smtp: true });
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      send.mockRejectedValue(new Error('connection refused'));
      const added = await add(cookie, { name: 'Selam Tesfaye', email: 'selam@jebel.test' }).expect(201);
      expect(added.body.invite).toMatchObject({ emailed: false, emailProblem: 'send_failed' });
      expect(added.body.invite.link).toContain('/invite/');
      expect(added.body.invite.emailDetail).toBe('connection refused'); // only the signed-in admin sees why, so the mail server can be fixed
    });

    it('lets an admin add another admin, who can then add people too', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const added = await add(await cookieFor('ceo@jebel.test'), { name: 'Second Owner', email: 'second@jebel.test', role: 'admin' }).expect(201);
      expect(added.body.user.role).toBe('admin');
      await request(server).post('/api/staff/auth/invite/accept').send({ token: tokenOf(added.body.invite.link), password: NEW_PASSWORD }).expect(204);

      const second = await cookieFor('second@jebel.test', NEW_PASSWORD);
      const profile = await me(second).expect(200);
      expect(profile.body.user.role).toBe('admin');
      expect(profile.body).not.toHaveProperty('mfa'); // no authenticator asked of anyone
      await add(second, { name: 'Third Person', email: 'third@jebel.test' }).expect(201);
    });
  });

  describe('choosing the password with the link', () => {
    async function invited(areas?: string[]) {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      const added = await add(cookie, { name: 'Selam Tesfaye', email: 'selam@jebel.test', ...(areas ? { areas } : {}) }).expect(201);
      return { cookie, added, token: tokenOf(added.body.invite.link) };
    }

    it('shows who the link is for and what their account can open, without needing to be signed in', async () => {
      const { token } = await invited(['customers', 'reports']);
      const info = await request(server).get(`/api/staff/auth/invite/${token}`).expect(200);
      expect(info.body).toEqual({ name: 'Selam Tesfaye', email: 'selam@jebel.test', role: 'staff', areas: ['customers', 'reports'], language: 'en' });
      expect(JSON.stringify(info.body)).not.toContain(token);
    });

    it('answers the same 404 for a link that never existed as for one that is spent or expired, and refuses text that cannot be a link', async () => {
      const { token } = await invited();
      const stranger = 'A'.repeat(43);
      expect((await request(server).get(`/api/staff/auth/invite/${stranger}`).expect(404)).body.error).toBe('invite_invalid');
      await request(server).post('/api/staff/auth/invite/accept').send({ token: stranger, password: NEW_PASSWORD }).expect(404);
      await request(server).get('/api/staff/auth/invite/short').expect(400);

      await prisma.staffInvite.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
      expect((await request(server).get(`/api/staff/auth/invite/${token}`).expect(404)).body.error).toBe('invite_invalid');
      await request(server).post('/api/staff/auth/invite/accept').send({ token, password: NEW_PASSWORD }).expect(404);
    });

    it('refuses a weak password with the reasons and keeps the link alive; a good password signs the person in, once', async () => {
      const { token } = await invited();
      const weak = await request(server).post('/api/staff/auth/invite/accept').send({ token, password: 'short' }).expect(400);
      expect(weak.body.error).toBe('weak_password');
      expect(weak.body.reasons).toContain('too_short');
      const emailPart = await request(server).post('/api/staff/auth/invite/accept').send({ token, password: 'selam-selam-2026' }).expect(400);
      expect(emailPart.body.reasons).toContain('contains_email');
      await request(server).get(`/api/staff/auth/invite/${token}`).expect(200); // not spent

      await request(server).post('/api/staff/auth/invite/accept').send({ token, password: NEW_PASSWORD }).expect(204);
      const cookie = await cookieFor('selam@jebel.test', NEW_PASSWORD);
      const profile = await me(cookie).expect(200);
      expect(profile.body.user).toMatchObject({ email: 'selam@jebel.test', role: 'staff', areas: ['customers', 'umrah_hajj', 'website'] });
      expect(profile.body.mustChangePassword).toBe(false); // they chose it themselves: no second change is forced
      expect(profile.body).not.toHaveProperty('mfa');
      expect((await prisma.staffCredential.findFirstOrThrow({ where: { staffUser: { email: 'selam@jebel.test' } } })).passwordHash).toMatch(/^\$scrypt\$/);
      expect(JSON.stringify(await prisma.auditLog.findMany())).not.toContain(NEW_PASSWORD);

      // The link is spent.
      await request(server).get(`/api/staff/auth/invite/${token}`).expect(404);
      await request(server).post('/api/staff/auth/invite/accept').send({ token, password: 'another-good-password-77' }).expect(404);
      await signIn('selam@jebel.test', 'another-good-password-77').expect(401);
    });

    it('lets only one of two quick tries with the same link win', async () => {
      const { token } = await invited();
      const results = await Promise.all([
        request(server).post('/api/staff/auth/invite/accept').send({ token, password: NEW_PASSWORD }),
        request(server).post('/api/staff/auth/invite/accept').send({ token, password: 'second-try-password-88' }),
      ]);
      expect(results.map((result) => result.status).sort((a, b) => a - b)).toEqual([204, 404]);
      expect(await prisma.staffCredential.count({ where: { staffUser: { email: 'selam@jebel.test' } } })).toBe(1);
    });

    it('stops a deactivated person from using their link', async () => {
      const { cookie, added, token } = await invited();
      await as(cookie).patch(`/api/staff/admin/staff/${added.body.user.id}`).send({ active: false }).expect(200);
      await request(server).get(`/api/staff/auth/invite/${token}`).expect(404);
      await request(server).post('/api/staff/auth/invite/accept').send({ token, password: NEW_PASSWORD }).expect(404);
    });
  });

  describe('sending the link again', () => {
    it('makes a new link, ends the old one, and also resets a forgotten password: the old password and sessions stop working', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const worker = await createPerson('staff@jebel.test', 'staff');
      const adminCookie = await cookieFor('ceo@jebel.test');
      const workerCookie = await cookieFor('staff@jebel.test');

      const again = await as(adminCookie).post(`/api/staff/admin/staff/${worker.id}/invite`).expect(200);
      const token = tokenOf(again.body.invite.link);
      expect(again.body.user.invitePending).toBe(true);
      await request(server).get(`/api/staff/auth/invite/${token}`).expect(200);

      const second = await as(adminCookie).post(`/api/staff/admin/staff/${worker.id}/invite`).expect(200);
      await request(server).get(`/api/staff/auth/invite/${token}`).expect(404); // replaced by the newer link
      expect(await prisma.staffInvite.count({ where: { usedAt: null } })).toBe(1);

      await request(server).post('/api/staff/auth/invite/accept').send({ token: tokenOf(second.body.invite.link), password: NEW_PASSWORD }).expect(204);
      await signIn('staff@jebel.test', PASSWORD).expect(401); // the old password is gone
      await me(workerCookie).expect(401); // and so is the old session
      await cookieFor('staff@jebel.test', NEW_PASSWORD);
    });

    it('refuses to invite a deactivated account, and an unknown one', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const gone = await prisma.staffUser.create({ data: { name: 'Gone Person', email: 'gone@jebel.test', active: false } });
      const cookie = await cookieFor('ceo@jebel.test');
      const refused = await as(cookie).post(`/api/staff/admin/staff/${gone.id}/invite`);
      expect(refused.status).toBe(400);
      expect(refused.body.error).toBe('inactive');
      expect((await as(cookie).post('/api/staff/admin/staff/00000000-0000-4000-8000-000000000000/invite')).status).toBe(404);
      expect((await as(cookie).post('/api/staff/admin/staff/not-a-uuid/invite')).status).toBe(400);
    });
  });

  describe('changing what a person can open', () => {
    it('applies at once, even to a person who is signed in: areas, role, then deactivation', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const worker = await createPerson('staff@jebel.test', 'staff', { areas: ['customers', 'umrah_hajj'] });
      const adminCookie = await cookieFor('ceo@jebel.test');
      const workerCookie = await cookieFor('staff@jebel.test');
      expect((await me(workerCookie)).body.user.areas).toEqual(['customers', 'umrah_hajj']);

      const changed = await as(adminCookie).patch(`/api/staff/admin/staff/${worker.id}`).send({ areas: ['payments', 'payments', 'website'] }).expect(200);
      expect(changed.body.areas).toEqual(['payments', 'website']);
      expect((await me(workerCookie).expect(200)).body.user.areas).toEqual(['payments', 'website']); // same session, no new sign-in

      await as(adminCookie).patch(`/api/staff/admin/staff/${worker.id}`).send({ role: 'admin' }).expect(200);
      expect((await me(workerCookie).expect(200)).body.user.role).toBe('admin');
      await as(workerCookie).get('/api/staff/admin/staff').expect(200); // now an admin: the settings open

      await as(adminCookie).patch(`/api/staff/admin/staff/${worker.id}`).send({ role: 'staff' }).expect(200);
      expect((await as(workerCookie).get('/api/staff/admin/staff')).status).toBe(403);

      await as(adminCookie).patch(`/api/staff/admin/staff/${worker.id}`).send({ active: false }).expect(200);
      await me(workerCookie).expect(401); // signed out at once
      await signIn('staff@jebel.test').expect(401);
      await as(adminCookie).patch(`/api/staff/admin/staff/${worker.id}`).send({ active: true }).expect(200);
      await signIn('staff@jebel.test').expect(200);

      const logs = await prisma.auditLog.findMany({ where: { action: 'staff.access_changed' }, orderBy: { createdAt: 'asc' } });
      expect(logs.length).toBe(5);
      expect(logs[0]!.summary).toMatchObject({ areas: { from: ['customers', 'umrah_hajj'], to: ['payments', 'website'] } });
    });

    it('lets the admin correct a name, the language, and (until a password is chosen) the email; refuses what makes no sense', async () => {
      await start();
      await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      const added = await add(cookie, { name: 'Selam Tesfa', email: 'selam@jebel.tset' }).expect(201);
      const id: string = added.body.user.id;

      const fixed = await as(cookie).patch(`/api/staff/admin/staff/${id}`).send({ name: 'Selam Tesfaye', email: 'selam@jebel.test', language: 'om' }).expect(200);
      expect(fixed.body).toMatchObject({ name: 'Selam Tesfaye', email: 'selam@jebel.test', language: 'om' });
      expect((await as(cookie).patch(`/api/staff/admin/staff/${id}`).send({ email: 'ceo@jebel.test' })).status).toBe(409);
      expect((await as(cookie).patch(`/api/staff/admin/staff/${id}`).send({ areas: ['settings'] })).status).toBe(400);
      expect((await as(cookie).patch(`/api/staff/admin/staff/${id}`).send({ role: 'owner' })).status).toBe(400);

      await request(server).post('/api/staff/auth/invite/accept').send({ token: tokenOf(added.body.invite.link), password: NEW_PASSWORD }).expect(204);
      const afterPassword = await as(cookie).patch(`/api/staff/admin/staff/${id}`).send({ email: 'other@jebel.test' });
      expect(afterPassword.status).toBe(400); // the email is the sign-in name now
      expect(afterPassword.body.error).toBe('email_locked');
    });

    it('always keeps one active admin: the last one cannot be made staff or deactivated, even by themselves', async () => {
      await start();
      const boss = await createPerson('ceo@jebel.test', 'admin');
      const cookie = await cookieFor('ceo@jebel.test');
      for (const body of [{ role: 'staff' }, { active: false }]) {
        const refused = await as(cookie).patch(`/api/staff/admin/staff/${boss.id}`).send(body);
        expect(refused.status).toBe(400);
        expect(refused.body.error).toBe('last_admin');
        expect(refused.body.message).toContain('only active Super Admin');
      }
      expect((await prisma.staffUser.findUniqueOrThrow({ where: { id: boss.id } })).role).toBe('admin');

      // With a second admin the first may step down.
      await createPerson('second@jebel.test', 'admin');
      await as(cookie).patch(`/api/staff/admin/staff/${boss.id}`).send({ role: 'staff' }).expect(200);
    });
  });
});
