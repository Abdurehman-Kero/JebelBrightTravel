import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { pageTextKeys, type StaffArea, type StaffRole, type TranslatedText } from '@jebel/shared';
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

type Entry = { key: string; value: TranslatedText | null; updatedAt: string | null };

// The page texts of the website (About, why us, how it works, About page, legal pages): who may edit them, what is accepted, what the
// public website reads.
describe('Page texts (e2e)', () => {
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
    await runSeed(prisma, { sample: false }); // the website's own wording for every text that has some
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
  const list = (cookie: string) => request(server).get('/api/staff/admin/website/texts').set('Cookie', cookie);
  const save = (cookie: string, key: string, value: Record<string, string>) => request(server).put(`/api/staff/admin/website/texts/${key}`).set('Cookie', cookie).send({ value });
  const pub = () => request(server).get('/api/public/texts');

  it('is for people with the Website area: staff by default, the CEO always, nobody signed out, and staff it was switched off for are refused', async () => {
    await request(server).get('/api/staff/admin/website/texts').expect(401);
    await request(server).put('/api/staff/admin/website/texts/about.title').send({ value: { en: 'x' } }).expect(401);
    const staff = await person('staff@jebel.test', 'staff');
    const ceo = await person('ceo@jebel.test', 'admin', []);
    const without = await person('without@jebel.test', 'staff', ['customers']);
    await list(staff).expect(200);
    await list(ceo).expect(200);
    const refused = await list(without);
    expect(refused.status).toBe(403);
    expect(refused.body.error).toBe('no_access');
    expect((await save(without, 'about.title', { en: 'Hacked' })).status).toBe(403);
    expect((await prisma.siteText.findUniqueOrThrow({ where: { key: 'about.title' } })).value).not.toMatchObject({ en: 'Hacked' });
  });

  it('lists every editable text in screen order: the website\'s own wording for most, nothing yet for the three legal pages', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    const entries = (await list(cookie).expect(200)).body as Entry[];
    expect(entries.map((entry) => entry.key)).toEqual([...pageTextKeys]);
    const bare = entries.filter((entry) => entry.value === null).map((entry) => entry.key);
    expect(bare).toEqual(['legal.terms.body', 'legal.privacy.body', 'legal.refunds.body']);
    const why = entries.find((entry) => entry.key === 'why.items.licensed.title')!;
    expect(why.value).toMatchObject({ en: 'Licensed and trusted', om: expect.any(String), am: expect.any(String), ar: expect.any(String), so: expect.any(String), ti: expect.any(String) });
  });

  it('saves a text, shows it to the public with the languages that have words, and tells the website to refresh', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    const saved = (await save(cookie, 'aboutPage.quote', { en: '  Go and create your own story.  ', om: 'Oomisha keessan uumaa.', ar: '   ', so: '' }).expect(200)).body as Entry;
    expect(saved.value).toEqual({ en: 'Go and create your own story.', om: 'Oomisha keessan uumaa.' }); // trimmed, the blank languages dropped
    expect(notify).toHaveBeenCalledWith('texts');
    const texts = (await pub().expect(200)).body as Record<string, TranslatedText>;
    expect(texts['aboutPage.quote']).toEqual({ en: 'Go and create your own story.', om: 'Oomisha keessan uumaa.' });
    expect(Object.keys(texts)).toHaveLength(30); // the starting texts; the legal pages have none yet
    expect((await pub()).headers['cache-control']).toContain('s-maxage=60');
    const log = await prisma.auditLog.findMany({ where: { entity: 'text' } });
    expect(log.map((entry) => [entry.action, entry.entityId])).toEqual([['website.text.updated', 'aboutPage.quote']]);
    expect(log[0]!.summary).toEqual({ languages: ['en', 'om'] });
  });

  it('keeps paragraph breaks inside a text and accepts the *accent* stars of a heading', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    await save(cookie, 'about.title', { en: 'Halal journeys, *planned with *care**' }).expect(200);
    await save(cookie, 'legal.terms.body', { en: '## Booking\n\nYou book with us.\n\n## Payment\n\nBy bank transfer.' }).expect(200);
    const texts = (await pub()).body as Record<string, TranslatedText>;
    expect(texts['about.title'].en).toBe('Halal journeys, *planned with *care**');
    expect(texts['legal.terms.body'].en).toBe('## Booking\n\nYou book with us.\n\n## Payment\n\nBy bank transfer.');
  });

  it('never leaves a text without its English wording, except a legal page (emptying it takes it down)', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    const refused = await save(cookie, 'why.title', { en: '   ', om: 'Maqaa' });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toBe('english');
    expect((await prisma.siteText.findUniqueOrThrow({ where: { key: 'why.title' } })).value).toMatchObject({ en: expect.stringContaining('Why') });

    await save(cookie, 'legal.refunds.body', { en: 'Refunds are paid in 14 days.' }).expect(200);
    expect(((await pub()).body as Record<string, unknown>)['legal.refunds.body']).toBeDefined();
    notify.mockClear();
    const cleared = (await save(cookie, 'legal.refunds.body', { en: '', om: 'Maallaqni deebi\'a.' }).expect(200)).body as Entry;
    expect(cleared.value).toBeNull();
    expect(notify).toHaveBeenCalledWith('texts');
    expect(((await pub()).body as Record<string, unknown>)['legal.refunds.body']).toBeUndefined();
    expect(await prisma.siteText.count({ where: { key: 'legal.refunds.body' } })).toBe(0);
    expect((await prisma.auditLog.findMany({ where: { entity: 'text', entityId: 'legal.refunds.body' }, orderBy: { createdAt: 'asc' } })).map((entry) => entry.action)).toEqual(['website.text.updated', 'website.text.cleared']);
  });

  it('refuses a text that is not one of the editable ones, a bad key, an unknown language or too much text', async () => {
    const cookie = await person('staff@jebel.test', 'staff');
    expect((await save(cookie, 'footer.terms', { en: 'Rules' })).status).toBe(404);
    expect((await save(cookie, 'nav.about', { en: 'About' })).body.error).toBe('not_found');
    expect((await save(cookie, 'a..b', { en: 'x' })).status).toBe(400);
    expect((await save(cookie, 'about.title', { en: 'x', xx: 'y' })).status).toBe(400);
    expect((await save(cookie, 'about.title', { en: 'x'.repeat(30_001) })).status).toBe(400);
    expect((await request(server).put('/api/staff/admin/website/texts/about.title').set('Cookie', cookie).send({ en: 'x' })).status).toBe(400); // no "value"
    expect(await prisma.siteText.count({ where: { key: { in: ['footer.terms', 'nav.about', 'a..b'] } } })).toBe(0);
  });

  it('shows the public only the editable texts that have English wording', async () => {
    await prisma.siteText.create({ data: { key: 'footer.terms', value: { en: 'Not an editable text' } } });
    const texts = (await pub().expect(200)).body as Record<string, unknown>;
    expect(texts['footer.terms']).toBeUndefined();
    expect(texts['about.title']).toBeDefined();
  });

  it('the database refuses a text with no English wording on its own', async () => {
    await expect(prisma.siteText.create({ data: { key: 'legal.privacy.body', value: { om: 'Qofa' } } })).rejects.toThrow();
    await expect(prisma.siteText.create({ data: { key: 'legal.privacy.body', value: { en: '   ' } } })).rejects.toThrow();
    await expect(prisma.siteText.create({ data: { key: 'legal.privacy.body', value: ['en'] } })).rejects.toThrow();
    expect(await prisma.siteText.count({ where: { key: 'legal.privacy.body' } })).toBe(0);
  });
});
