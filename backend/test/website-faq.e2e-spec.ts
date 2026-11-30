import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import type { StaffArea, StaffRole } from '@jebel/shared';
import { runSeed } from '../prisma/seed/index.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { RevalidateService } from '../src/modules/website/revalidate.service.js';
import { emptyDatabase } from './empty-database.js';

const PASSWORD = 'correct horse battery staple';
const hasher = new PasswordHasher({ logN: 12 });

function sessionCookie(response: request.Response): string {
  const header = (response.headers['set-cookie'] as unknown as string[] | undefined)?.find((cookie) => cookie.startsWith('__Host-sid='));
  if (!header) throw new Error('no session cookie in the response');
  return header.split(';')[0]!;
}

type Question = { id: string; topic: string; question: { en: string; om?: string }; answer: { en: string }; position: number; published: boolean };

// The website's questions and answers: what staff may do with them, and what the public website reads.
describe('The FAQ of the website content API (e2e)', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;
  let server: ReturnType<NestNodeApplication['getHttpServer']>;
  let notify: ReturnType<typeof vi.spyOn>;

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
    await runSeed(prisma, { sample: false }); // the services a question may belong to (and the starting questions)
    await prisma.faq.deleteMany(); // these tests start from an empty list; the seeded questions have their own test below
    notify = vi.spyOn(RevalidateService.prototype, 'notify').mockImplementation(() => undefined);
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  async function person(email: string, role: StaffRole, areas?: StaffArea[]) {
    await prisma.staffUser.create({ data: { name: `Test ${role}`, email, role, ...(areas ? { areas } : {}), credential: { create: { passwordHash: await hasher.hash(PASSWORD) } } } });
    return sessionCookie(await request(server).post('/api/staff/auth/sign-in').send({ email, password: PASSWORD }).expect(200));
  }
  const as = (cookie: string) => ({
    get: (path: string) => request(server).get(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    post: (path: string) => request(server).post(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    patch: (path: string) => request(server).patch(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
    delete: (path: string) => request(server).delete(`/api/staff/admin/website/${path}`).set('Cookie', cookie),
  });
  const pub = () => request(server).get('/api/public/faq');
  const add = async (cookie: string, topic: string, en: string, extra: Record<string, unknown> = {}) =>
    (await as(cookie).post('faq').send({ topic, question: { en }, answer: { en: `Answer to: ${en}` }, ...extra }).expect(201)).body as Question;

  describe('who may use it', () => {
    it('is for people with the Website area: staff by default, the CEO always, not signed-out visitors, not staff it was switched off for', async () => {
      await request(server).get('/api/staff/admin/website/faq').expect(401);
      const staff = await person('staff@jebel.test', 'staff');
      const ceo = await person('ceo@jebel.test', 'admin', []);
      const without = await person('without@jebel.test', 'staff', ['customers']);
      await as(staff).get('faq').expect(200);
      await as(ceo).get('faq').expect(200);
      const refused = await as(without).post('faq').send({ topic: 'general', question: { en: 'Q?' }, answer: { en: 'A.' } });
      expect(refused.status).toBe(403);
      expect(refused.body.error).toBe('no_access');
      expect((await as(without).get('faq')).status).toBe(403);
      expect(await prisma.faq.count()).toBe(0);
    });
  });

  describe('adding and publishing', () => {
    it('starts a question as a draft, needs English for the question and the answer, and refuses an unknown topic', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const created = await add(cookie, 'umrah', 'How long does the visa take?');
      expect(created).toMatchObject({ topic: 'umrah', published: false, question: { en: 'How long does the visa take?' } });
      expect(notify).toHaveBeenCalledWith('faq');
      expect((await pub().expect(200)).body).toEqual([]); // a draft is not public

      for (const body of [
        { topic: 'umrah', question: { om: 'Gaaffii' }, answer: { en: 'A.' } },
        { topic: 'umrah', question: { en: 'Q?' }, answer: { en: '  ' } },
        { topic: 'cruises', question: { en: 'Q?' }, answer: { en: 'A.' } },
        { question: { en: 'Q?' }, answer: { en: 'A.' } },
      ]) {
        expect((await as(cookie).post('faq').send(body)).status, JSON.stringify(body)).toBe(400);
      }
      expect(await prisma.faq.count()).toBe(1);
    });

    it('shows only published questions to the public, in order, with every language, and takes a hidden one off again', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const first = await add(cookie, 'general', 'Why are prices not shown?', { published: true });
      await add(cookie, 'general', 'A draft nobody sees');
      const third = await add(cookie, 'hajj', 'When can I register for Hajj?', { published: true, question: { en: 'When can I register for Hajj?', om: 'Yoom galmaa’uu danda’a?' } });

      let list = (await pub().expect(200)).body as Question[];
      expect(list.map((item) => item.question.en)).toEqual(['Why are prices not shown?', 'When can I register for Hajj?']);
      expect(list.map((item) => item.topic)).toEqual(['general', 'hajj']);
      expect(list[1]!.question.om).toBe('Yoom galmaa’uu danda’a?');
      expect(Object.keys(list[0]!).sort()).toEqual(['answer', 'id', 'question', 'topic']); // nothing internal (no position, no dates)
      expect((await pub()).headers['cache-control']).toContain('s-maxage=60');

      await as(cookie).patch(`faq/${first.id}`).send({ published: false }).expect(200);
      list = (await pub()).body as Question[];
      expect(list.map((item) => item.id)).toEqual([third.id]);
    });

    it('leaves out a stored question that has no English text (a damaged row never breaks the website)', async () => {
      await prisma.faq.create({ data: { serviceKey: null, question: { om: 'Gaaffii' }, answer: { en: 'A.' }, position: 0, published: true } });
      await prisma.faq.create({ data: { serviceKey: null, question: { en: 'Fine?' }, answer: { en: 'Fine.' }, position: 1, published: true } });
      expect(((await pub().expect(200)).body as Question[]).map((item) => item.question.en)).toEqual(['Fine?']);
    });
  });

  describe('changing', () => {
    it('edits any part of a question, and moves it to the end of another topic when the topic changes', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const a = await add(cookie, 'flight', 'Can I change a ticket?', { published: true });
      await add(cookie, 'visa', 'How long is a visa valid?', { published: true });
      const c = await add(cookie, 'flight', 'Do you sell domestic tickets?', { published: true });

      const edited = (await as(cookie).patch(`faq/${a.id}`).send({ answer: { en: 'Yes, before you pay we tell you the rules.' } }).expect(200)).body as Question;
      expect(edited).toMatchObject({ topic: 'flight', question: { en: 'Can I change a ticket?' }, answer: { en: 'Yes, before you pay we tell you the rules.' }, position: a.position });

      const moved = (await as(cookie).patch(`faq/${a.id}`).send({ topic: 'visa' }).expect(200)).body as Question;
      expect(moved.topic).toBe('visa');
      expect(moved.position).toBeGreaterThan(c.position); // joins the end
      const visa = ((await pub()).body as Question[]).filter((item) => item.topic === 'visa').map((item) => item.question.en);
      expect(visa).toEqual(['How long is a visa valid?', 'Can I change a ticket?']);

      await as(cookie).patch(`faq/${'0198a3a0-0000-7000-8000-000000000000'}`).send({ published: true }).expect(404);
      await as(cookie).patch('faq/not-an-id').send({ published: true }).expect(400);
    });

    it('treats a question stored for transport as part of the hotels topic, and saves a hotels question as hotel', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      await prisma.faq.create({ data: { serviceKey: 'transport', question: { en: 'Do you arrange airport transfers?' }, answer: { en: 'Yes.' }, position: 0, published: true } });
      expect(((await pub()).body as Question[])[0]!.topic).toBe('hotel');
      const made = await add(cookie, 'hotel', 'How far are the hotels from the Haram?');
      expect((await prisma.faq.findUniqueOrThrow({ where: { id: made.id } })).serviceKey).toBe('hotel');
    });

    it('puts the questions of one topic in the order given, and refuses a list that mixes topics, repeats a question or names one that is gone', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const one = await add(cookie, 'hajj', 'First?', { published: true });
      const other = await add(cookie, 'umrah', 'Other topic?', { published: true });
      const two = await add(cookie, 'hajj', 'Second?', { published: true });
      const three = await add(cookie, 'hajj', 'Third?', { published: true });

      await as(cookie).post('faq/reorder').send({ ids: [three.id, one.id, two.id] }).expect(204);
      const hajj = ((await as(cookie).get('faq').expect(200)).body as Question[]).filter((item) => item.topic === 'hajj').map((item) => item.question.en);
      expect(hajj).toEqual(['Third?', 'First?', 'Second?']);
      expect(((await pub()).body as Question[]).filter((item) => item.topic === 'hajj').map((item) => item.question.en)).toEqual(['Third?', 'First?', 'Second?']);
      expect(((await pub()).body as Question[]).find((item) => item.topic === 'umrah')?.id).toBe(other.id); // the other topic is untouched

      const mixed = await as(cookie).post('faq/reorder').send({ ids: [one.id, other.id] });
      expect(mixed.status).toBe(400);
      expect(mixed.body.error).toBe('mixed_topics');
      expect((await as(cookie).post('faq/reorder').send({ ids: [one.id, one.id] })).status).toBe(400);
      expect((await as(cookie).post('faq/reorder').send({ ids: [one.id, '0198a3a0-0000-7000-8000-000000000000'] })).status).toBe(404);
      expect((await as(cookie).post('faq/reorder').send({ ids: [] })).status).toBe(400);
    });

    it('deletes a question for good', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const made = await add(cookie, 'general', 'Temporary?', { published: true });
      await as(cookie).delete(`faq/${made.id}`).expect(204);
      await as(cookie).delete(`faq/${made.id}`).expect(404);
      expect(((await pub()).body as Question[]).length).toBe(0);
    });
  });

  describe('the audit log and the website refresh', () => {
    it('records who added, changed, moved and deleted a question, and asks the website to refresh each time', async () => {
      const cookie = await person('staff@jebel.test', 'staff');
      const made = await add(cookie, 'tour', 'Is lunch included?', { published: true });
      await as(cookie).patch(`faq/${made.id}`).send({ published: false }).expect(200);
      await as(cookie).post('faq/reorder').send({ ids: [made.id] }).expect(204);
      await as(cookie).delete(`faq/${made.id}`).expect(204);
      const logs = await prisma.auditLog.findMany({ where: { entity: 'faq' }, orderBy: { createdAt: 'asc' } });
      expect(logs.map((log) => log.action)).toEqual(['website.faq.created', 'website.faq.updated', 'website.faq.reordered', 'website.faq.deleted']);
      expect(new Set(logs.map((log) => log.actorId)).size).toBe(1);
      expect((notify.mock.calls as string[][]).filter(([tag]) => tag === 'faq')).toHaveLength(4);
    });
  });

  describe('the starting questions', () => {
    it('are what the seed loaded: every topic is there with its questions in all six languages', async () => {
      await prisma.faq.deleteMany();
      await runSeed(prisma, { sample: false });
      const list = (await pub().expect(200)).body as (Question & { question: Record<string, string> })[];
      expect(list).toHaveLength(38);
      const counts = Object.fromEntries(['general', 'umrah', 'hajj', 'flight', 'visa', 'hotel', 'tour'].map((topic) => [topic, list.filter((item) => item.topic === topic).length]));
      expect(counts).toEqual({ general: 5, umrah: 4, hajj: 7, flight: 6, visa: 6, hotel: 6, tour: 4 });
      expect(list[0]!.question.en).toBe('Why are prices not shown on the website?'); // the first general question, as on the home page
      for (const item of list) expect(Object.keys(item.question).sort(), item.id).toEqual(['am', 'ar', 'en', 'om', 'so', 'ti']);
    });
  });
});
