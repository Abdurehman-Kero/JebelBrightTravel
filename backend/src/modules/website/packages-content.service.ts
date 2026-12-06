import { Injectable } from '@nestjs/common';
import type { TranslatedText } from '@jebel/shared';
import type { z } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { RevalidateService } from './revalidate.service.js';
import { bad, missing } from './website-errors.js';
import { newPackageSlug } from './tour-fields.js';
import type { levelCreateSchema, levelUpdateSchema } from './website.schemas.js';


const levelInclude = { _count: { select: { departures: true, bookings: true } } } satisfies Prisma.PackageInclude;

/**
 * The website's Umrah levels (Economy, Standard, Ramadan...: the package every Umrah departure belongs to), rows of `packages`.
 * A new one is a draft; every change is written to the audit log and tells the public website to refresh. Prices never appear
 * here: they are internal. The tours are in `tours-content.service.ts`.
 */
@Injectable()
export class PackagesContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  private async audit(actor: StaffPrincipal, entity: string, id: string, action: string, summary: Record<string, unknown> = {}) {
    await this.prisma.auditLog.create({ data: { actorId: actor.id, action: `website.${entity}.${action}`, entity, entityId: id, summary: summary as Prisma.InputJsonObject } });
  }

  private async nextPosition(): Promise<number> {
    const last = await this.prisma.package.aggregate({ where: { serviceKey: 'umrah' }, _max: { position: true } });
    return (last._max.position ?? -1) + 1;
  }

  // ── Umrah levels ──────────────────────────────────────────────────────────────────────────────────────────────────
  private levelDto(row: Prisma.PackageGetPayload<{ include: typeof levelInclude }>) {
    return { id: row.id, title: row.title as unknown as TranslatedText, published: row.status === 'published', position: row.position, departureCount: row._count.departures, updatedAt: row.updatedAt };
  }

  async listLevels() {
    const rows = await this.prisma.package.findMany({ where: { serviceKey: 'umrah' }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: levelInclude });
    return rows.map((row) => this.levelDto(row));
  }

  async createLevel(actor: StaffPrincipal, input: z.output<typeof levelCreateSchema>) {
    const row = await this.prisma.package.create({
      data: {
        serviceKey: 'umrah',
        slug: newPackageSlug('umrah', input.title.en),
        title: input.title as Prisma.InputJsonObject,
        summary: input.title as Prisma.InputJsonObject, // a level has no text of its own: the column needs something
        status: input.published ? 'published' : 'draft',
        publishedAt: input.published ? new Date() : null,
        position: await this.nextPosition(),
      },
      include: levelInclude,
    });
    await this.audit(actor, 'level', row.id, 'created', { published: input.published });
    this.revalidate.notify('departures');
    return this.levelDto(row);
  }

  async updateLevel(actor: StaffPrincipal, id: string, input: z.output<typeof levelUpdateSchema>) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'umrah' } });
    if (!before) return missing('level');
    const row = await this.prisma.package.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title as Prisma.InputJsonObject, summary: input.title as Prisma.InputJsonObject } : {}),
        ...(input.published !== undefined ? { status: input.published ? 'published' : 'draft', ...(input.published && !before.publishedAt ? { publishedAt: new Date() } : {}) } : {}),
      },
      include: levelInclude,
    });
    await this.audit(actor, 'level', id, 'updated', { published: row.status === 'published' });
    this.revalidate.notify('departures');
    return this.levelDto(row);
  }

  async removeLevel(actor: StaffPrincipal, id: string) {
    const before = await this.prisma.package.findFirst({ where: { id, serviceKey: 'umrah' }, include: levelInclude });
    if (!before) return missing('level');
    if (before._count.departures > 0) bad('has_departures', 'Delete or move its departures first');
    if (before._count.bookings > 0) bad('in_use', 'Bookings refer to it');
    await this.prisma.package.delete({ where: { id } });
    await this.audit(actor, 'level', id, 'deleted');
    this.revalidate.notify('departures');
  }

  async reorderLevels(actor: StaffPrincipal, ids: string[]) {
    await this.prisma.$transaction(ids.map((id, position) => this.prisma.package.updateMany({ where: { id, serviceKey: 'umrah' }, data: { position } })));
    await this.audit(actor, 'level', ids[0]!, 'reordered', { count: ids.length });
    this.revalidate.notify('departures');
  }
}
