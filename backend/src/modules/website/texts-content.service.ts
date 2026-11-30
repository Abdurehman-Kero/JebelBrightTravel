import { Injectable } from '@nestjs/common';
import { isOptionalPageText, isPageTextKey, pageTextKeys, type TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { RevalidateService } from './revalidate.service.js';
import { bad, missing } from './website-errors.js';
import type { pageTextSchema } from './website.schemas.js';

/** The text without the languages nobody wrote, and without spaces at its ends (a paragraph break inside it is kept). */
const cleaned = (value: Record<string, string | undefined>): Record<string, string> =>
  Object.fromEntries(Object.entries(value).flatMap(([language, text]) => (typeof text === 'string' && text.trim() !== '' ? [[language, text.trim()]] : [])));

/**
 * The texts of the public website that staff edit (the home page's About, "why us" and "how it works", the About page, the legal pages).
 * The keys are fixed (`pageTextGroups` in @jebel/shared): staff change the words, never which texts exist. A text always keeps its
 * English wording, except a legal page, whose text may be removed (the page then says it is being prepared). Every change is written to
 * the audit log and tells the website to refresh.
 */
@Injectable()
export class TextsContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  /** Every editable text with what is saved for it (`null`: nothing saved, the website shows its built-in wording), in screen order. */
  async list() {
    const rows = await this.prisma.siteText.findMany();
    const saved = new Map(rows.map((row) => [row.key, row]));
    return pageTextKeys.map((key) => ({ key, value: (saved.get(key)?.value as unknown as TranslatedText | undefined) ?? null, updatedAt: saved.get(key)?.updatedAt ?? null }));
  }

  async save(actor: StaffPrincipal, key: string, input: z.output<typeof pageTextSchema>) {
    if (!isPageTextKey(key)) return missing('text');
    const value = cleaned(input.value);
    if (!value.en) {
      if (!isOptionalPageText(key)) bad('english', 'Write the English text first');
      await this.prisma.siteText.deleteMany({ where: { key } });
      await this.audit(actor, key, 'cleared');
      this.revalidate.notify('texts');
      return { key, value: null, updatedAt: null };
    }
    const row = await this.prisma.siteText.upsert({ where: { key }, update: { value }, create: { key, value } });
    await this.audit(actor, key, 'updated', { languages: Object.keys(value) });
    this.revalidate.notify('texts');
    return { key, value: row.value as unknown as TranslatedText, updatedAt: row.updatedAt };
  }

  private async audit(actor: StaffPrincipal, key: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.text.${action}`, entity: 'text', entityId: key, summary: summary as Prisma.InputJsonObject } });
  }
}
