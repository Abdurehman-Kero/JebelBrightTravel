import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';
import type { DocumentType } from '@jebel/shared';
import type { z } from 'zod';
import { bad, missing } from '../../common/errors.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { BookingsService } from '../bookings/bookings.service.js';
import type { decisionSchema, uploadFieldsSchema } from './documents.schemas.js';

/** The biggest file that may be uploaded (a phone photo of a passport is 2 to 6 MB). */
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/** Types of files accepted, read from the first bytes (never from the name). */
const KINDS = [
  { mime: 'image/jpeg', ext: 'jpg', test: (b: Buffer) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/png', ext: 'png', test: (b: Buffer) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: 'image/webp', ext: 'webp', test: (b: Buffer) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
  { mime: 'application/pdf', ext: 'pdf', test: (b: Buffer) => b.length > 5 && b.toString('ascii', 0, 5) === '%PDF-' },
] as const;

/** Types that belong to a person: the traveler has to be named. */
const personal: DocumentType[] = ['passport', 'photo', 'vaccination'];

/** A file name as text for the list: no folders, no control characters, not too long. */
const cleanName = (name: string | undefined): string | null => {
  const base = (name ?? '').split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const text = base.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 120);
  return text === '' ? null : text;
};

/**
 * The customers' documents (passports, photos, vaccination certificates, receipts...): uploaded by staff on the booking page, kept in the PRIVATE disk
 * under a random name, never reachable except through a signed-in staff request (each opening is written to the audit log), checked or refused
 * by staff. A traveler's "documents" status follows the checks: received on upload, checked when the passport and the photo are both checked,
 * missing again when everything was refused.
 */
@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('documents') private readonly disk: StorageDisk,
    private readonly bookings: BookingsService,
  ) {}

  /** Recomputes the documents status of one traveler on one booking from the files they have. */
  private async refreshTraveler(tx: Prisma.TransactionClient, bookingId: string, travelerId: string | null) {
    if (!travelerId) return;
    const files = await tx.document.findMany({ where: { travelerId, type: { in: personal } }, select: { type: true, status: true } });
    if (files.length === 0) return;
    const checked = (type: DocumentType) => files.some((file) => file.type === type && file.status === 'verified');
    const state = checked('passport') && checked('photo') ? 'verified' : files.some((file) => file.status !== 'rejected') ? 'received' : 'missing';
    await tx.bookingTraveler.updateMany({ where: { bookingId, travelerId }, data: { documentsState: state } });
  }

  async upload(actor: StaffPrincipal, reference: string, file: { buffer: Buffer; originalname?: string } | undefined, fields: z.output<typeof uploadFieldsSchema>) {
    if (!file?.buffer?.length) return bad('no_file', 'Choose a file to upload');
    const kind = KINDS.find((candidate) => candidate.test(file.buffer));
    if (!kind) return bad('unsupported_file', 'Upload a JPEG, PNG, WebP or PDF file');
    const booking = await this.prisma.booking.findUnique({ where: { reference }, select: { id: true, stage: true } });
    if (!booking) return missing('booking');
    if (booking.stage === 'lost' || booking.stage === 'cancelled') return bad('booking_closed', 'This booking is closed');
    if (personal.includes(fields.type) && !fields.travelerId) return bad('needs_traveler', 'Choose whose document this is');
    let travelerId: string | null = null;
    if (fields.travelerId) {
      const entry = await this.prisma.bookingTraveler.findFirst({ where: { id: fields.travelerId, bookingId: booking.id }, select: { travelerId: true } });
      if (!entry) return missing('traveler');
      travelerId = entry.travelerId;
    }
    const key = `${randomUUID()}.${kind.ext}`;
    await this.disk.put(key, file.buffer, { contentType: kind.mime, cacheControl: 'private, no-store' });
    try {
      await this.prisma.$transaction(async (tx) => {
        const document = await tx.document.create({
          data: { bookingId: booking.id, travelerId, type: fields.type, fileKey: key, originalName: cleanName(file.originalname), mimeType: kind.mime, sizeBytes: file.buffer.length, status: 'received', uploadedById: actor.id },
        });
        if (travelerId && personal.includes(fields.type)) await tx.bookingTraveler.updateMany({ where: { bookingId: booking.id, travelerId, documentsState: 'missing' }, data: { documentsState: 'received' } });
        await tx.timelineEvent.create({ data: { bookingId: booking.id, type: 'file', actorId: actor.id, visibleToCustomer: false, data: { documentId: document.id, documentType: fields.type, action: 'uploaded' } } });
        await tx.booking.update({ where: { id: booking.id }, data: { updatedAt: new Date() } });
        await tx.auditLog.create({ data: { actorId: actor.id, action: 'document.uploaded', entity: 'document', entityId: document.id, summary: { type: fields.type, bytes: file.buffer.length } } });
      });
    } catch (error) {
      await this.disk.delete(key).catch(() => undefined);
      throw error;
    }
    return this.bookings.detailById(booking.id);
  }

  /** Streams a file to a signed-in staff member (and writes down that they looked at it). */
  async open(actor: StaffPrincipal, id: string) {
    const document = await this.prisma.document.findUnique({ where: { id }, select: { id: true, fileKey: true, mimeType: true, originalName: true, type: true } });
    if (!document) return missing('document');
    try {
      const file = await this.disk.get(document.fileKey);
      await this.prisma.auditLog.create({ data: { actorId: actor.id, action: 'document.opened', entity: 'document', entityId: id, summary: { type: document.type } } });
      return { file, mimeType: document.mimeType, name: document.originalName ?? `document-${document.type}` };
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) return missing('file');
      throw error;
    }
  }

  async decide(actor: StaffPrincipal, id: string, input: z.output<typeof decisionSchema>) {
    const document = await this.prisma.document.findUnique({ where: { id }, select: { id: true, bookingId: true, travelerId: true, type: true, status: true } });
    if (!document?.bookingId) return missing('document');
    const bookingId = document.bookingId;
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.document.update({
        where: { id },
        data: input.status === 'received' ? { status: 'received', verifiedById: null, rejectReason: null } : { status: input.status, verifiedById: actor.id, rejectReason: input.status === 'rejected' ? (input.reason ?? null) : null },
      });
      await this.refreshTraveler(tx, bookingId, document.travelerId);
      await tx.timelineEvent.create({ data: { bookingId, type: 'file', actorId: actor.id, visibleToCustomer: false, text: input.status === 'rejected' ? (input.reason ?? null) : null, data: { documentId: id, documentType: document.type, action: input.status } } });
      await tx.booking.update({ where: { id: bookingId }, data: { updatedAt: now } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: `document.${input.status}`, entity: 'document', entityId: id, summary: { type: document.type } } });
    });
    return this.bookings.detailById(bookingId);
  }

  /** Takes away a file uploaded by mistake. A file that was checked has to be put back to "to check" first. */
  async remove(actor: StaffPrincipal, id: string) {
    const document = await this.prisma.document.findUnique({ where: { id }, select: { id: true, bookingId: true, travelerId: true, type: true, status: true, fileKey: true } });
    if (!document?.bookingId) return missing('document');
    if (document.status === 'verified') return bad('document_verified', 'Put the file back to "to check" before removing it');
    const bookingId = document.bookingId;
    await this.prisma.$transaction(async (tx) => {
      await tx.document.delete({ where: { id } });
      await this.refreshTraveler(tx, bookingId, document.travelerId);
      await tx.timelineEvent.create({ data: { bookingId, type: 'file', actorId: actor.id, visibleToCustomer: false, data: { documentType: document.type, action: 'removed' } } });
      await tx.booking.update({ where: { id: bookingId }, data: { updatedAt: new Date() } });
      await tx.auditLog.create({ data: { actorId: actor.id, action: 'document.removed', entity: 'document', entityId: id, summary: { type: document.type } } });
    });
    await this.disk.delete(document.fileKey).catch((error: unknown) => {
      if (!(error instanceof StorageFileNotFoundError)) this.logger.warn(`Could not delete the file of document ${id}: ${error instanceof Error ? error.message : String(error)}`);
    });
    return this.bookings.detailById(bookingId);
  }
}
