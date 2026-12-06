import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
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

/** The first bytes of real files with some filler: the API reads the kind of a file from these, never from the name. */
const png = () => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('picture '.repeat(30))]);
const pdf = () => Buffer.from('%PDF-1.4\n% ticket\n'.padEnd(300, 'x'));
const voice = () => Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.from('opus voice note '.repeat(30))]);
const exe = () => Buffer.from('MZ\x90\x00\x03\x00\x00\x00 not a program', 'latin1');

type Sent = { id: string; body: string; attachment: { kind: string; name: string; mime: string; size: number; seconds: number | null; image: boolean } | null; replyTo: { attachment: { kind: string } | null } | null };

// Files and voice notes in the Chat: private, only the two people can open them, and they go when their message goes.
describe('Chat files and voice (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let root: string;

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'jebel-chat-files-'));
    process.env.STORAGE_ROOT = root;
  });
  afterAll(() => {
    delete process.env.STORAGE_ROOT;
    rmSync(root, { recursive: true, force: true });
  });

  beforeEach(async () => {
    rmSync(join(root, 'documents'), { recursive: true, force: true });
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

  async function person(name: string) {
    const email = `${name}@jebel.test`;
    const user = await prisma.staffUser.create({ data: { name: `Test ${name}`, email, role: 'staff', credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    return { cookie: sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200)), id: user.id };
  }
  type Who = { cookie: string; id: string };
  const chat = (method: 'get' | 'post' | 'patch' | 'delete', who: Who, path: string) => request(server)[method](`/api/staff/chat${path}`).set('Cookie', who.cookie);
  const attach = (from: Who, to: Who, file: { data: Buffer; name: string } | null, fields: Record<string, string> = {}) => {
    const req = chat('post', from, `/people/${to.id}/attachments`);
    for (const [key, value] of Object.entries(fields)) req.field(key, value);
    return file ? req.attach('file', file.data, { filename: file.name }) : req;
  };
  const download = (who: Who, id: string, query = '', headers: Record<string, string> = {}) =>
    chat('get', who, `/messages/${id}/file${query}`).set(headers).buffer(true).parse((res, done) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
    });
  const stored = () => (existsSync(join(root, 'documents')) ? readdirSync(join(root, 'documents')).filter((name) => name.startsWith('chat-')) : []);

  it('needs a signed-in person to send or open anything', async () => {
    const id = '00000000-0000-4000-8000-000000000000';
    await request(server).post(`/api/staff/chat/people/${id}/attachments`).expect(401);
    await request(server).get(`/api/staff/chat/messages/${id}/file`).expect(401);
  });

  it('sends a file with a caption: both see it, the list previews it, the file comes back exactly, as a download', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await attach(hanan, selam, { data: pdf(), name: 'C:\\docs\\visa ticket.pdf' }, { body: '  Ticket for Abdi  ' }).expect(201)).body as Sent;
    expect(sent.body).toBe('Ticket for Abdi');
    expect(sent.attachment).toMatchObject({ kind: 'file', name: 'visa ticket.pdf', mime: 'application/pdf', size: pdf().length, seconds: null, image: false });
    expect(stored()).toHaveLength(1);
    expect(stored()[0]).not.toContain('ticket'); // the name on the disk is random

    const theirs = (await chat('get', selam, `/people/${hanan.id}/messages`).expect(200)).body as { messages: Sent[] };
    expect(theirs.messages[0]!.attachment?.name).toBe('visa ticket.pdf');
    const people = (await chat('get', selam, '/people').expect(200)).body as { id: string; last: { body: string; attachment: { kind: string; name: string } | null } | null }[];
    expect(people.find((p) => p.id === hanan.id)?.last).toMatchObject({ body: 'Ticket for Abdi', attachment: { kind: 'file', name: 'visa ticket.pdf' } });

    for (const who of [hanan, selam]) {
      const file = await download(who, sent.id).expect(200);
      expect((file.body as Buffer).equals(pdf())).toBe(true);
      expect(file.headers['content-type']).toBe('application/pdf');
      expect(file.headers['content-disposition']).toMatch(/^attachment;.*visa%20ticket\.pdf/);
      expect(file.headers['cache-control']).toBe('private, no-store');
      expect(file.headers['x-content-type-options']).toBe('nosniff');
      expect(file.headers['content-security-policy']).toContain('sandbox');
    }
  });

  it('shows a picture inline, and a download link can still force a download', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await attach(hanan, selam, { data: png(), name: 'passport.PNG' }).expect(201)).body as Sent;
    expect(sent.attachment).toMatchObject({ kind: 'file', mime: 'image/png', image: true });
    expect(sent.body).toBe('');
    expect((await download(selam, sent.id).expect(200)).headers['content-disposition']).toMatch(/^inline;/);
    expect((await download(selam, sent.id, '?download=1').expect(200)).headers['content-disposition']).toMatch(/^attachment;/);
  });

  it('sends a voice note: no caption, its length, played in the page, and skipped through with ranges', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await attach(hanan, selam, { data: voice(), name: 'blob' }, { kind: 'voice', seconds: '12', body: 'ignored' }).expect(201)).body as Sent;
    expect(sent.body).toBe('');
    expect(sent.attachment).toMatchObject({ kind: 'voice', mime: 'audio/webm', seconds: 12, name: 'voice.webm' });

    const whole = await download(selam, sent.id).expect(200);
    expect(whole.headers['content-disposition']).toMatch(/^inline;/);
    expect(whole.headers['accept-ranges']).toBe('bytes');
    expect((whole.body as Buffer).equals(voice())).toBe(true);
    const part = await download(selam, sent.id, '', { Range: 'bytes=4-19' }).expect(206);
    expect((part.body as Buffer).equals(voice().subarray(4, 20))).toBe(true);
    expect(part.headers['content-range']).toBe(`bytes 4-19/${voice().length}`);
    expect((await download(selam, sent.id, '', { Range: 'bytes=-10' }).expect(206)).body).toHaveLength(10);
    await download(selam, sent.id, '', { Range: `bytes=${voice().length + 5}-` }).expect(416);

    await chat('patch', hanan, `/messages/${sent.id}`).send({ body: 'caption' }).expect(400);
    const people = (await chat('get', selam, '/people').expect(200)).body as { last: { attachment: { kind: string } | null } | null }[];
    expect(people[0]!.last?.attachment?.kind).toBe('voice');
    // a reply to it quotes it as a voice note
    const answer = (await chat('post', selam, `/people/${hanan.id}/messages`).send({ body: 'ok', replyToId: sent.id }).expect(201)).body as Sent;
    expect(answer.replyTo?.attachment?.kind).toBe('voice');
  });

  it('refuses what is not a file we accept: programs, a name that lies, an empty request, a voice note that is not audio, a file that is too big', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    expect((await attach(hanan, selam, { data: exe(), name: 'setup.exe' })).body).toMatchObject({ error: 'unsupported_file' });
    expect((await attach(hanan, selam, { data: exe(), name: 'photo.png' })).body).toMatchObject({ error: 'unsupported_file' });
    expect((await attach(hanan, selam, { data: pdf(), name: 'photo.png' })).body).toMatchObject({ error: 'unsupported_file' });
    expect((await attach(hanan, selam, { data: png(), name: 'voice.webm' }, { kind: 'voice' })).body).toMatchObject({ error: 'unsupported_file' });
    expect((await attach(hanan, selam, null, { kind: 'file' })).body).toMatchObject({ error: 'no_file' });
    await attach(hanan, selam, { data: pdf(), name: 'a.pdf' }, { kind: 'video' }).expect(400);
    await attach(hanan, selam, { data: pdf(), name: 'a.pdf' }, { replyToId: '00000000-0000-4000-8000-000000000000' }).expect(400);
    await attach(hanan, hanan, { data: pdf(), name: 'a.pdf' }).expect(400); // nobody writes to themselves
    await attach(hanan, selam, { data: Buffer.concat([pdf(), Buffer.alloc(11 * 1024 * 1024)]), name: 'big.pdf' }).expect(413);
    expect(stored()).toHaveLength(0);
    expect(await prisma.chatMessage.count()).toBe(0);
  });

  it('keeps a file between the two people: a third person and the one who deleted it for themselves cannot open it', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const dawit = await person('dawit');
    const sent = (await attach(hanan, selam, { data: pdf(), name: 'secret.pdf' }).expect(201)).body as Sent;
    await download(dawit, sent.id).expect(404);
    await chat('delete', selam, `/messages/${sent.id}?for=me`).expect(200);
    await download(selam, sent.id).expect(404);
    await download(hanan, sent.id).expect(200);
    expect(stored()).toHaveLength(1); // hanan still has it
    await chat('delete', hanan, `/messages/${sent.id}?for=me`).expect(200); // now both have deleted it
    expect(stored()).toHaveLength(0);
    expect(await prisma.chatMessage.count()).toBe(0);
  });

  it('deletes the file with the message when the writer deletes it for everyone, and with a conversation cleared on both sides', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const one = (await attach(hanan, selam, { data: pdf(), name: 'one.pdf' }).expect(201)).body as Sent;
    await attach(selam, hanan, { data: voice(), name: 'v' }, { kind: 'voice', seconds: '3' }).expect(201);
    expect(stored()).toHaveLength(2);
    await chat('delete', selam, `/messages/${one.id}?for=everyone`).expect(400); // only the writer may
    await chat('delete', hanan, `/messages/${one.id}?for=everyone`).expect(200);
    expect(stored()).toHaveLength(1);
    await chat('delete', hanan, `/people/${selam.id}/messages?alsoThem=true`).expect(200);
    expect(stored()).toHaveLength(0);
  });

  it('clearing only my side keeps what the other still has, and removes what nobody can reach any more', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const a = (await attach(hanan, selam, { data: pdf(), name: 'a.pdf' }).expect(201)).body as Sent;
    await attach(hanan, selam, { data: png(), name: 'b.png' }).expect(201);
    await chat('delete', selam, `/messages/${a.id}?for=me`).expect(200);
    await chat('delete', hanan, `/people/${selam.id}/messages`).expect(200); // hanan clears her side: a.pdf is now hidden by both
    expect(stored()).toHaveLength(1); // b.png: selam still has it
    expect(await prisma.chatMessage.count()).toBe(1);
    await chat('delete', selam, `/people/${hanan.id}/messages`).expect(200);
    expect(stored()).toHaveLength(0);
  });

  it('forwards a copy of the file: the two messages live and die separately', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const dawit = await person('dawit');
    const sent = (await attach(hanan, selam, { data: pdf(), name: 'quote.pdf' }, { body: 'Quote' }).expect(201)).body as Sent;
    const copy = (await chat('post', selam, `/people/${dawit.id}/forward`).send({ messageId: sent.id }).expect(201)).body as Sent & { forwardedFrom: string };
    expect(copy.forwardedFrom).toBe('Test hanan');
    expect(copy.attachment).toMatchObject({ name: 'quote.pdf', kind: 'file' });
    expect(copy.body).toBe('Quote');
    expect(stored()).toHaveLength(2);
    await chat('delete', hanan, `/messages/${sent.id}?for=everyone`).expect(200);
    expect(stored()).toHaveLength(1);
    expect(((await download(dawit, copy.id).expect(200)).body as Buffer).equals(pdf())).toBe(true);
  });

  it('lets the writer change the caption of a file', async () => {
    const hanan = await person('hanan');
    const selam = await person('selam');
    const sent = (await attach(hanan, selam, { data: pdf(), name: 'a.pdf' }, { body: 'old' }).expect(201)).body as Sent;
    const edited = (await chat('patch', hanan, `/messages/${sent.id}`).send({ body: 'new' }).expect(200)).body as Sent;
    expect(edited.body).toBe('new');
    expect(edited.attachment?.name).toBe('a.pdf');
  });
});
