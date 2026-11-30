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

/** The first bytes of real files, with some filler: what the upload reads to know the kind of file (never the name). */
const jpeg = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('JFIF passport scan '.repeat(20))]);
const png = () => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('photo '.repeat(20))]);
const pdf = () => Buffer.from('%PDF-1.4\n% receipt\n'.padEnd(200, 'x'));

// The customers' documents: private files on a booking, uploaded and checked by staff, reached only with a session.
describe('Documents (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let root: string;
  let cookie: string;
  let counter = 0;

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'jebel-documents-'));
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
    counter = 0;
    const email = 'hanan@jebel.test';
    await prisma.staffUser.create({ data: { name: 'Test hanan', email, role: 'staff', credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    cookie = sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200));
  });
  afterEach(async () => {
    await app.close();
  });

  const post = (path: string, body: object = {}) => request(server).post(`/api/staff${path}`).set('Cookie', cookie).send(body);
  /** A booking with two travelers, made the way staff make one. */
  async function booking(extra: object = {}) {
    const made = (await post('/bookings', { name: 'Abdi Hassan', phone: `+2519${String(++counter).padStart(8, '0')}`, service: 'umrah', summary: 'Umrah, 2 adults', travelers: ['ABDI HASSAN', 'FATUMA ALI'], ...extra }).expect(201)).body;
    return made as { reference: string; travelers: { id: string }[] };
  }
  const upload = (reference: string, fields: Record<string, string>, file?: { data: Buffer; name: string }) => {
    const req = request(server).post(`/api/staff/bookings/${reference}/documents`).set('Cookie', cookie);
    for (const [key, value] of Object.entries(fields)) req.field(key, value);
    return file ? req.attach('file', file.data, { filename: file.name }) : req;
  };
  const detail = async (reference: string) => (await request(server).get(`/api/staff/bookings/${reference}`).set('Cookie', cookie).expect(200)).body;
  const stored = () => (existsSync(join(root, 'documents')) ? readdirSync(join(root, 'documents')).filter((name) => !name.startsWith('.')) : []);

  it('needs a signed-in staff member for everything', async () => {
    const { reference } = await booking();
    await request(server).post(`/api/staff/bookings/${reference}/documents`).expect(401);
    await request(server).get('/api/staff/documents/00000000-0000-4000-8000-000000000000/file').expect(401);
    await request(server).post('/api/staff/documents/00000000-0000-4000-8000-000000000000/decision').send({ status: 'verified' }).expect(401);
    await request(server).delete('/api/staff/documents/00000000-0000-4000-8000-000000000000').expect(401);
  });

  it('keeps an uploaded file in the private disk under a random name, and shows it on the booking with the traveler\'s status updated', async () => {
    const { reference, travelers } = await booking();
    const body = (await upload(reference, { type: 'passport', travelerId: travelers[0]!.id }, { data: jpeg(), name: '../../etc/ABDI passport.jpg' }).expect(201)).body;
    expect(body.documents).toHaveLength(1);
    expect(body.documents[0]).toMatchObject({ type: 'passport', status: 'received', owner: 'ABDI HASSAN', travelerId: travelers[0]!.id, name: 'ABDI passport.jpg', mimeType: 'image/jpeg', uploadedBy: 'Test hanan', verifiedBy: null });
    expect(body.documents[0].sizeBytes).toBe(jpeg().length);
    expect(body.travelers.map((t: { documentsState: string }) => t.documentsState)).toEqual(['received', 'missing']);
    expect(body.timeline.at(-1)).toMatchObject({ type: 'file', data: { documentType: 'passport', action: 'uploaded' } });

    // A random name on the documents disk; nothing in the public photos disk.
    const files = stored();
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^[0-9a-f-]{36}\.jpg$/);
    expect(existsSync(join(root, 'photos')) ? readdirSync(join(root, 'photos')).filter((name) => !name.startsWith('.')) : []).toEqual([]);
    expect((await prisma.document.findFirstOrThrow()).fileKey).toBe(files[0]);
    expect(await prisma.auditLog.count({ where: { action: 'document.uploaded' } })).toBe(1);
  });

  it('accepts JPEG, PNG, WebP and PDF by their first bytes and refuses everything else, or a missing file', async () => {
    const { reference, travelers } = await booking();
    const person = { type: 'photo', travelerId: travelers[0]!.id };
    await upload(reference, person, { data: png(), name: 'photo.png' }).expect(201);
    await upload(reference, { type: 'receipt' }, { data: pdf(), name: 'receipt.pdf' }).expect(201);
    const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([1, 0, 0, 0]), Buffer.from('WEBPVP8 '), Buffer.alloc(40)]);
    await upload(reference, { type: 'other' }, { data: webp, name: 'x.webp' }).expect(201);
    // The name says jpg, the bytes say text (or a script): refused.
    for (const data of [Buffer.from('hello, I am not a picture'), Buffer.from('<script>alert(1)</script>'), Buffer.from([0x4d, 0x5a, 0x90, 0x00]), Buffer.from('GIF89a......')]) {
      const refused = await upload(reference, person, { data, name: 'passport.jpg' });
      expect([refused.status, refused.body.error]).toEqual([400, 'unsupported_file']);
    }
    const none = await upload(reference, person);
    expect([none.status, none.body.error]).toEqual([400, 'no_file']);
    expect((await upload(reference, { type: 'selfie', travelerId: travelers[0]!.id }, { data: jpeg(), name: 'a.jpg' })).status).toBe(400);
    expect(stored()).toHaveLength(3);
  });

  it('needs the traveler for a person\'s papers, and only a traveler of this booking', async () => {
    const one = await booking();
    const two = await booking();
    const lonely = await upload(one.reference, { type: 'passport' }, { data: jpeg(), name: 'p.jpg' });
    expect([lonely.status, lonely.body.error]).toEqual([400, 'needs_traveler']);
    expect((await upload(one.reference, { type: 'vaccination' }, { data: jpeg(), name: 'v.jpg' })).body.error).toBe('needs_traveler');
    expect((await upload(one.reference, { type: 'passport', travelerId: two.travelers[0]!.id }, { data: jpeg(), name: 'p.jpg' })).status).toBe(404); // another booking's traveler
    expect((await upload(one.reference, { type: 'passport', travelerId: 'not-an-id' }, { data: jpeg(), name: 'p.jpg' })).status).toBe(400);
    expect((await upload('JB-26-000000', { type: 'receipt' }, { data: pdf(), name: 'r.pdf' })).status).toBe(404);
    // A receipt belongs to the whole booking.
    expect((await upload(one.reference, { type: 'receipt' }, { data: pdf(), name: 'r.pdf' }).expect(201)).body.documents[0]).toMatchObject({ owner: null, travelerId: null });
    expect(stored()).toHaveLength(1);
  });

  it('refuses a file over 10 MB, and files for a closed booking, without keeping anything', async () => {
    const { reference, travelers } = await booking();
    const big = Buffer.concat([jpeg(), Buffer.alloc(10 * 1024 * 1024 + 10)]);
    expect((await upload(reference, { type: 'passport', travelerId: travelers[0]!.id }, { data: big, name: 'big.jpg' })).status).toBe(413);
    await post(`/bookings/${reference}/lost`, { reason: 'other' }).expect(200);
    const closed = await upload(reference, { type: 'passport', travelerId: travelers[0]!.id }, { data: jpeg(), name: 'p.jpg' });
    expect([closed.status, closed.body.error]).toEqual([400, 'booking_closed']);
    expect(stored()).toHaveLength(0);
    expect(await prisma.document.count()).toBe(0);
  });

  it('gives a file back only to a signed-in person, exactly as it was stored, never cached, and writes down who opened it', async () => {
    const { reference, travelers } = await booking();
    const id = (await upload(reference, { type: 'passport', travelerId: travelers[0]!.id }, { data: jpeg(), name: 'passport.jpg' }).expect(201)).body.documents[0].id;
    const file = await request(server).get(`/api/staff/documents/${id}/file`).set('Cookie', cookie).buffer(true).parse((res, done) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
    }).expect(200);
    expect((file.body as Buffer).equals(jpeg())).toBe(true);
    expect(file.headers['content-type']).toBe('image/jpeg');
    expect(file.headers['cache-control']).toBe('private, no-store');
    expect(file.headers['x-content-type-options']).toBe('nosniff');
    expect(file.headers['content-disposition']).toContain('passport.jpg');
    expect(await prisma.auditLog.count({ where: { action: 'document.opened', entityId: id } })).toBe(1);
    // The public picture route cannot reach it, by its name or by anything else.
    const key = (await prisma.document.findFirstOrThrow()).fileKey;
    expect((await request(server).get(`/api/public/media/${key}`)).status).toBeGreaterThanOrEqual(400);
    expect((await request(server).get(`/api/staff/documents/00000000-0000-4000-8000-000000000000/file`).set('Cookie', cookie)).status).toBe(404);
  });

  it('checks or refuses a file, and the traveler\'s status follows: checked passport and photo, then everything refused', async () => {
    const { reference, travelers } = await booking();
    const traveler = { travelerId: travelers[0]!.id };
    const passport = (await upload(reference, { type: 'passport', ...traveler }, { data: jpeg(), name: 'p.jpg' }).expect(201)).body.documents[0].id as string;
    const photo = (await upload(reference, { type: 'photo', ...traveler }, { data: png(), name: 'f.png' }).expect(201)).body.documents[1].id as string;
    const state = async () => (await detail(reference)).travelers[0].documentsState as string;

    expect((await post(`/documents/${passport}/decision`, { status: 'verified' }).expect(200)).body.documents[0]).toMatchObject({ status: 'verified', verifiedBy: 'Test hanan' });
    expect(await state()).toBe('received'); // the photo is still to check
    await post(`/documents/${photo}/decision`, { status: 'verified' }).expect(200);
    expect(await state()).toBe('verified');

    // Back to "to check" takes the status back; refusing needs a reason.
    await post(`/documents/${photo}/decision`, { status: 'received' }).expect(200);
    expect(await state()).toBe('received');
    expect((await post(`/documents/${photo}/decision`, { status: 'rejected' })).status).toBe(400);
    expect((await post(`/documents/${photo}/decision`, { status: 'rejected', reason: 'no' })).status).toBe(400);
    const refused = (await post(`/documents/${photo}/decision`, { status: 'rejected', reason: 'The photo is blurred' }).expect(200)).body;
    expect(refused.documents[1]).toMatchObject({ status: 'rejected', rejectReason: 'The photo is blurred' });
    expect(refused.timeline.at(-1)).toMatchObject({ type: 'file', text: 'The photo is blurred', data: { action: 'rejected' } });
    await post(`/documents/${passport}/decision`, { status: 'rejected', reason: 'Page is cut off' }).expect(200);
    expect(await state()).toBe('missing'); // everything refused: the traveler has to send them again
    expect((await post('/documents/00000000-0000-4000-8000-000000000000/decision', { status: 'verified' })).status).toBe(404);
    expect((await post(`/documents/${passport}/decision`, { status: 'maybe' })).status).toBe(400);
  });

  it('removes a file uploaded by mistake (not a checked one), from the list and from the disk', async () => {
    const { reference, travelers } = await booking();
    const id = (await upload(reference, { type: 'passport', travelerId: travelers[0]!.id }, { data: jpeg(), name: 'wrong.jpg' }).expect(201)).body.documents[0].id as string;
    await post(`/documents/${id}/decision`, { status: 'verified' }).expect(200);
    const blocked = await request(server).delete(`/api/staff/documents/${id}`).set('Cookie', cookie);
    expect([blocked.status, blocked.body.error]).toEqual([400, 'document_verified']);
    expect(stored()).toHaveLength(1);

    await post(`/documents/${id}/decision`, { status: 'received' }).expect(200);
    const after = (await request(server).delete(`/api/staff/documents/${id}`).set('Cookie', cookie).expect(200)).body;
    expect(after.documents).toEqual([]);
    expect(stored()).toHaveLength(0);
    expect(await prisma.document.count()).toBe(0);
    expect((await request(server).delete(`/api/staff/documents/${id}`).set('Cookie', cookie)).status).toBe(404);
    expect(await prisma.auditLog.count({ where: { action: 'document.removed' } })).toBe(1);
  });
});
