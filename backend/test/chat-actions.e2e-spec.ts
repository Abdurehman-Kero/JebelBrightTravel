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

// Chat actions, the way Telegram has them: edit, delete (for me or for everyone), clear history, pin, forward.
describe('Chat actions (e2e)', () => {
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
  const patch = (who: { cookie: string }, path: string, body?: object) => request(server).patch(`/api/staff/chat${path}`).set('Cookie', who.cookie).send(body);
  const del = (who: { cookie: string }, path: string) => request(server).delete(`/api/staff/chat${path}`).set('Cookie', who.cookie);
  const bodies = async (who: { cookie: string }, other: { id: string }) => ((await get(who, `/people/${other.id}/messages`).expect(200)).body as { messages: { body: string }[] }).messages.map((m) => m.body);
  type Sent = { id: string; edited: boolean; body: string; forwardedFrom: string | null; pinned: boolean };

  it('lets the writer edit a message: both sides see the new text marked as edited, nobody else may change it', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await say(hanan, selam, 'Visa arrives monday')).body as Sent;
    expect(sent.edited).toBe(false);
    await patch(selam, `/messages/${sent.id}`, { body: 'hacked' }).expect(400);
    const edited = (await patch(hanan, `/messages/${sent.id}`, { body: '  Visa arrives tuesday ' }).expect(200)).body as Sent;
    expect(edited).toMatchObject({ body: 'Visa arrives tuesday', edited: true });
    const seen = (await get(selam, `/people/${hanan.id}/messages`).expect(200)).body as { messages: Sent[] };
    expect(seen.messages[0]).toMatchObject({ body: 'Visa arrives tuesday', edited: true });
    const same = (await patch(hanan, `/messages/${sent.id}`, { body: 'Visa arrives tuesday' }).expect(200)).body as Sent;
    expect(same.edited).toBe(true);
    await patch(hanan, `/messages/${sent.id}`, { body: '   ' }).expect(400);
    await patch(hanan, '/messages/0198b4e0-0000-7000-8000-000000000000', { body: 'x' }).expect(404);
  });

  it('deletes a message for me only: the other person keeps it, and when both delete it it is really gone', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const first = (await say(hanan, selam, 'one')).body as Sent;
    await say(hanan, selam, 'two');
    await del(selam, `/messages/${first.id}`).expect(200);
    expect(await bodies(selam, hanan)).toEqual(['two']);
    expect(await bodies(hanan, selam)).toEqual(['one', 'two']);
    await del(selam, `/messages/${first.id}`).expect(404); // already gone from their side
    await del(hanan, `/messages/${first.id}`).expect(200);
    expect(await prisma.chatMessage.count({ where: { id: first.id } })).toBe(0);
  });

  it('deletes a message for everyone, but only if I wrote it', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const mine = (await say(hanan, selam, 'wrong chat')).body as Sent;
    await del(selam, `/messages/${mine.id}?for=everyone`).expect(400);
    await del(hanan, `/messages/${mine.id}?for=everyone`).expect(200);
    expect(await bodies(selam, hanan)).toEqual([]);
    expect(await bodies(hanan, selam)).toEqual([]);
    await del(hanan, `/messages/${mine.id}?for=nobody`).expect(400);
  });

  it('keeps the unread count and the list honest after a message is deleted', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    await say(hanan, selam, 'old');
    const newest = (await say(hanan, selam, 'newest')).body as Sent;
    await del(hanan, `/messages/${newest.id}?for=everyone`).expect(200);
    expect((await get(selam, '/unread').expect(200)).body).toEqual({ unread: 1 });
    const list = (await get(selam, '/people').expect(200)).body as { last: { body: string } }[];
    expect(list[0]!.last.body).toBe('old');
    const hidden = (await say(hanan, selam, 'to hide')).body as Sent;
    await del(selam, `/messages/${hidden.id}`).expect(200);
    expect((await get(selam, '/unread').expect(200)).body).toEqual({ unread: 1 });
  });

  it('clears a conversation on my side only, or on both sides', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const ceo = await person('ceo', 'admin');
    await say(hanan, selam, 'a');
    await say(selam, hanan, 'b');
    await say(ceo, hanan, 'unrelated');
    await del(hanan, `/people/${selam.id}/messages`).expect(200);
    expect(await bodies(hanan, selam)).toEqual([]);
    expect(await bodies(selam, hanan)).toEqual(['a', 'b']);
    expect(((await get(hanan, '/people').expect(200)).body as { id: string; last: unknown }[]).find((p) => p.id === selam.id)?.last).toBeNull();
    expect(await bodies(hanan, ceo)).toEqual(['unrelated']);
    await say(hanan, selam, 'after');
    expect(await bodies(hanan, selam)).toEqual(['after']);
    await del(selam, `/people/${hanan.id}/messages?alsoThem=true`).expect(200);
    expect(await bodies(hanan, selam)).toEqual([]);
    expect(await bodies(selam, hanan)).toEqual([]);
    expect(await prisma.chatMessage.count({ where: { OR: [{ senderId: hanan.id, recipientId: selam.id }, { senderId: selam.id, recipientId: hanan.id }] } })).toBe(0);
    expect(await bodies(hanan, ceo)).toEqual(['unrelated']);
  });

  it('pins one message at a time to the top for both people, and unpins it', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const one = (await say(hanan, selam, 'important one')).body as Sent;
    const two = (await say(selam, hanan, 'important two')).body as Sent;
    const pinnedFor = async (who: { cookie: string }, other: { id: string }) => ((await get(who, `/people/${other.id}/messages`).expect(200)).body as { pinned: { id: string; mine: boolean; body: string } | null }).pinned;
    expect(await pinnedFor(hanan, selam)).toBeNull();
    await post(hanan, `/messages/${one.id}/pin`).expect(200);
    expect(await pinnedFor(selam, hanan)).toEqual({ id: one.id, mine: false, body: 'important one', attachment: null });
    await post(selam, `/messages/${two.id}/pin`).expect(200);
    expect(await pinnedFor(hanan, selam)).toEqual({ id: two.id, mine: false, body: 'important two', attachment: null });
    expect(await prisma.chatMessage.count({ where: { pinnedAt: { not: null } } })).toBe(1);
    await del(hanan, `/messages/${two.id}/pin`).expect(200);
    expect(await pinnedFor(selam, hanan)).toBeNull();
    await post(hanan, `/messages/${one.id}/pin`).expect(200);
    await del(hanan, `/messages/${one.id}`).expect(200); // deleted for me: no longer pinned on my side
    expect(await pinnedFor(hanan, selam)).toBeNull();
  });

  it('refuses to pin, edit or delete what belongs to someone else\'s conversation', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const ceo = await person('ceo', 'admin');
    const secret = (await say(hanan, selam, 'private')).body as Sent;
    await post(ceo, `/messages/${secret.id}/pin`).expect(404);
    await patch(ceo, `/messages/${secret.id}`, { body: 'x' }).expect(404);
    await del(ceo, `/messages/${secret.id}?for=everyone`).expect(404);
    await post(ceo, `/people/${hanan.id}/forward`, { messageId: secret.id }).expect(404);
  });

  it('forwards a copy to someone else, marked with who first wrote it, and keeps the first author when forwarded again', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const ceo = await person('ceo', 'admin');
    const original = (await say(hanan, selam, 'Group of 12 arrives Friday')).body as Sent;
    const copy = (await post(selam, `/people/${ceo.id}/forward`, { messageId: original.id }).expect(201)).body as Sent;
    expect(copy).toMatchObject({ body: 'Group of 12 arrives Friday', forwardedFrom: 'Test hanan' });
    const again = (await post(ceo, `/people/${hanan.id}/forward`, { messageId: copy.id }).expect(201)).body as Sent;
    expect(again.forwardedFrom).toBe('Test hanan');
    expect(await bodies(ceo, selam)).toEqual(['Group of 12 arrives Friday']);
    await post(selam, `/people/${selam.id}/forward`, { messageId: original.id }).expect(400);
    await post(selam, `/people/${ceo.id}/forward`, { messageId: 'nope' }).expect(400);
  });

  it('does not let a reply point at a message that was deleted for me', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const first = (await say(hanan, selam, 'question')).body as Sent;
    await del(selam, `/messages/${first.id}`).expect(200);
    await say(selam, hanan, 'answer', { replyToId: first.id }).expect(400);
  });
});
