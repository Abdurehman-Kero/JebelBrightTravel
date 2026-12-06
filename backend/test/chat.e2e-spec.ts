import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import type { StaffRole } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

// The Staff Portal's Chat: the CEO and every staff member are on each other's list from the start, write privately, and see what was read.
describe('Chat (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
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
    await runSeed(prisma, { sample: false });
  });
  afterEach(async () => {
    await app.close();
  });

  async function person(name: string, role: StaffRole = 'staff') {
    const email = `${name}@jebel.test`;
    const user = await prisma.staffUser.create({ data: { name: `Test ${name}`, email, role, credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    return { cookie: sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200)), id: user.id };
  }
  const get = (who: { cookie: string }, path: string) => request(server).get(`/api/staff/chat${path}`).set('Cookie', who.cookie);
  const post = (who: { cookie: string }, path: string, body?: object) => request(server).post(`/api/staff/chat${path}`).set('Cookie', who.cookie).send(body);
  const say = (from: { cookie: string }, to: { id: string }, body: string, extra: object = {}) => post(from, `/people/${to.id}/messages`, { body, ...extra });

  it('needs a signed-in person', async () => {
    await request(server).get('/api/staff/chat/people').expect(401);
    await request(server).get('/api/staff/chat/unread').expect(401);
  });

  it('puts the CEO and every staff member on each other\'s list from the start, with nobody added by hand', async () => {
    const ceo = await person('ceo', 'admin');
    const hanan = await person('hanan');
    const selam = await person('selam');
    const asCeo = (await get(ceo, '/people').expect(200)).body as { id: string; name: string; role: string; last: unknown; unread: number }[];
    expect(asCeo.map((p) => p.name).sort()).toEqual(['Test hanan', 'Test selam']);
    expect(asCeo.every((p) => p.last === null && p.unread === 0)).toBe(true);
    const asHanan = (await get(hanan, '/people').expect(200)).body as { id: string; name: string; role: string }[];
    expect(asHanan.map((p) => p.id).sort()).toEqual([ceo.id, selam.id].sort());
    expect(asHanan.find((p) => p.id === ceo.id)?.role).toBe('admin');
    expect(JSON.stringify(asHanan)).not.toContain('email');
  });

  it('leaves out people who were deactivated, and the person asking', async () => {
    const ceo = await person('ceo', 'admin');
    const gone = await person('gone');
    await prisma.staffUser.update({ where: { id: gone.id }, data: { active: false } });
    expect(((await get(ceo, '/people').expect(200)).body as unknown[]).length).toBe(0);
    await say(ceo, gone, 'hello').expect(400);
  });

  it('delivers a message, shows it in the list as the last one, and counts it as unread for the other person only', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await say(hanan, selam, '  Did the Umrah visas arrive?  ').expect(201)).body as { id: string; mine: boolean; body: string; read: boolean };
    expect(sent).toMatchObject({ mine: true, body: 'Did the Umrah visas arrive?', read: false });

    const forSelam = (await get(selam, '/people').expect(200)).body as { id: string; unread: number; last: { body: string; mine: boolean } }[];
    expect(forSelam[0]).toMatchObject({ id: hanan.id, unread: 1, last: { body: 'Did the Umrah visas arrive?', mine: false } });
    expect((await get(selam, '/unread').expect(200)).body).toEqual({ unread: 1 });
    expect((await get(hanan, '/unread').expect(200)).body).toEqual({ unread: 0 });
    const forHanan = (await get(hanan, '/people').expect(200)).body as { unread: number; last: { mine: boolean; read: boolean } }[];
    expect(forHanan[0]).toMatchObject({ unread: 0, last: { mine: true, read: false } });
  });

  it('shows two ticks to the sender once the other person opens the conversation, and clears their unread count', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    await say(hanan, selam, 'one');
    await say(hanan, selam, 'two');
    expect((await post(selam, `/people/${hanan.id}/read`).expect(200)).body).toEqual({ read: 2 });
    expect((await post(selam, `/people/${hanan.id}/read`).expect(200)).body).toEqual({ read: 0 });
    expect((await get(selam, '/unread').expect(200)).body).toEqual({ unread: 0 });
    const seen = (await get(hanan, `/people/${selam.id}/messages`).expect(200)).body as { messages: { read: boolean }[] };
    expect(seen.messages.map((m) => m.read)).toEqual([true, true]);
  });

  it('returns the conversation oldest first, the same text from both sides, and pages back with `before`', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    for (let i = 1; i <= 103; i += 1) await say(i % 2 ? hanan : selam, i % 2 ? selam : hanan, `message ${i}`);
    const page = (await get(hanan, `/people/${selam.id}/messages`).expect(200)).body as { hasMore: boolean; person: { name: string }; messages: { id: string; body: string; mine: boolean }[] };
    expect(page.person.name).toBe('Test selam');
    expect(page.hasMore).toBe(true);
    expect(page.messages).toHaveLength(100);
    expect(page.messages[0]).toMatchObject({ body: 'message 4', mine: false });
    expect(page.messages.at(-1)).toMatchObject({ body: 'message 103', mine: true });
    const older = (await get(hanan, `/people/${selam.id}/messages?before=${page.messages[0]!.id}`).expect(200)).body as { hasMore: boolean; messages: { body: string }[] };
    expect(older).toMatchObject({ hasMore: false });
    expect(older.messages.map((m) => m.body)).toEqual(['message 1', 'message 2', 'message 3']);
    const other = (await get(selam, `/people/${hanan.id}/messages`).expect(200)).body as { messages: { body: string; mine: boolean }[] };
    expect(other.messages.at(-1)).toMatchObject({ body: 'message 103', mine: false });
  });

  it('keeps a conversation private: a third person sees nothing of it, not even in their list', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const ceo = await person('ceo', 'admin');
    await say(hanan, selam, 'private words');
    const ceoView = (await get(ceo, `/people/${selam.id}/messages`).expect(200)).body as { messages: unknown[] };
    expect(ceoView.messages).toEqual([]);
    expect(JSON.stringify((await get(ceo, '/people').expect(200)).body)).not.toContain('private words');
    expect((await post(ceo, `/people/${hanan.id}/read`).expect(200)).body).toEqual({ read: 0 });
    expect((await get(selam, '/unread').expect(200)).body).toEqual({ unread: 1 });
  });

  it('shows what a reply answers, and refuses an answer to a message from another conversation', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const ceo = await person('ceo', 'admin');
    const first = (await say(hanan, selam, 'Can you check JB-26-512377?')).body as { id: string };
    const reply = (await say(selam, hanan, 'Done', { replyToId: first.id }).expect(201)).body as { replyTo: { id: string; mine: boolean; body: string } };
    expect(reply.replyTo).toEqual({ id: first.id, mine: false, body: 'Can you check JB-26-512377?', attachment: null });
    const elsewhere = (await say(ceo, hanan, 'Another talk')).body as { id: string };
    await say(selam, hanan, 'Wrong place', { replyToId: elsewhere.id }).expect(400);
  });

  it('refuses an empty message, one that is too long, a message to yourself and to someone who does not exist', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    await say(hanan, selam, '   ').expect(400);
    await say(hanan, selam, 'x'.repeat(2001)).expect(400);
    await say(hanan, selam, 'x'.repeat(2000)).expect(201);
    await say(hanan, hanan, 'hello me').expect(400);
    await say(hanan, { id: '0198b4e0-0000-7000-8000-000000000000' }, 'hello').expect(400);
    await get(hanan, '/people/not-an-id/messages').expect(400);
  });
});
