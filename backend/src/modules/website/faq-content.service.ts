import { Injectable } from '@nestjs/common';
import type { TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { serviceOf, topicOf } from './faq-topics.js';
import { RevalidateService } from './revalidate.service.js';
import { bad, missing } from './website-errors.js';
import type { faqCreateSchema, faqUpdateSchema } from './website.schemas.js';

/**
 * The website's questions and answers as the Staff Portal edits them. A new question is a draft; every change is written to the
 * audit log and tells the public website to refresh the pages that show questions (tag `faq`).
 */
@Injectable()
export class FaqContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  private dto(row: Prisma.FaqGetPayload<object>) {
    return {
      id: row.id,
      topic: topicOf(row.serviceKey),
      question: row.question as unknown as TranslatedText,
      answer: row.answer as unknown as TranslatedText,
      position: row.position,
      published: row.published,
      updatedAt: row.updatedAt,
    };
  }

  private async audit(actor: StaffPrincipal, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.faq.${action}`, entity: 'faq', entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  private async nextPosition(): Promise<number> {
    const last = await this.prisma.faq.aggregate({ _max: { position: true } });
    return (last._max.position ?? -1) + 1;
  }

  async list() {
    const rows = await this.prisma.faq.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] });
    return rows.map((row) => this.dto(row));
  }

  async create(actor: StaffPrincipal, input: z.output<typeof faqCreateSchema>) {
    const row = await this.prisma.faq.create({
      data: {
        serviceKey: serviceOf(input.topic),
        question: input.question as Prisma.InputJsonObject,
        answer: input.answer as Prisma.InputJsonObject,
        published: input.published,
        position: await this.nextPosition(),
      },
    });
    await this.audit(actor, row.id, 'created', { topic: input.topic, published: row.published });
    this.revalidate.notify('faq');
    return this.dto(row);
  }

  async update(actor: StaffPrincipal, id: string, input: z.output<typeof faqUpdateSchema>) {
    const before = await this.prisma.faq.findUnique({ where: { id } });
    if (!before) return missing('question');
    const moved = input.topic !== undefined && input.topic !== topicOf(before.serviceKey);
    const row = await this.prisma.faq.update({
      where: { id },
      data: {
        // A question moved to another topic joins the end of it.
        ...(moved ? { serviceKey: serviceOf(input.topic!), position: await this.nextPosition() } : {}),
        ...(input.question ? { question: input.question as Prisma.InputJsonObject } : {}),
        ...(input.answer ? { answer: input.answer as Prisma.InputJsonObject } : {}),
        ...(input.published !== undefined ? { published: input.published } : {}),
      },
    });
    await this.audit(actor, id, 'updated', { topic: topicOf(row.serviceKey), published: row.published });
    this.revalidate.notify('faq');
    return this.dto(row);
  }

  async remove(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.faq.findUnique({ where: { id } });
    if (!before) return missing('question');
    await this.prisma.faq.delete({ where: { id } });
    await this.audit(actor, id, 'deleted', { topic: topicOf(before.serviceKey) });
    this.revalidate.notify('faq');
  }

  /**
   * Saves the order of one topic's questions (the ids in the order they should appear). Only the order inside a topic ever shows,
   * so each question takes its place in the list as its position.
   */
  async reorder(actor: StaffPrincipal, ids: string[]) {
    if (new Set(ids).size !== ids.length) bad('invalid', 'A question is listed twice');
    const rows = await this.prisma.faq.findMany({ where: { id: { in: ids } } });
    if (rows.length !== ids.length) return missing('question');
    if (new Set(rows.map((row) => topicOf(row.serviceKey))).size > 1) bad('mixed_topics', 'Put the questions of one topic in order at a time');
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.faq.update({ where: { id }, data: { position } })));
    await this.audit(actor, ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('faq');
  }
}
