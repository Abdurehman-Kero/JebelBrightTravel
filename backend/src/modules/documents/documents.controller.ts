import { Body, Controller, Delete, Get, HttpCode, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-node';
import { Readable } from 'node:stream';
import type { z } from 'zod';
import { StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { decisionSchema, documentIdSchema, referenceSchema, uploadFieldsSchema } from './documents.schemas.js';
import { DocumentsService, MAX_DOCUMENT_BYTES } from './documents.service.js';

type Out<T extends z.ZodType> = z.output<T>;

/**
 * The customers' documents, for staff who sign in (the same people who open Bookings). Files are private: the only way to read one is `GET .../file`
 * with a session, and the answer is never cached or guessed from the name.
 */
@Controller('staff')
@UseGuards(StaffAccessGuard)
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  /** Uploads one file (JPEG, PNG, WebP or PDF, at most 10 MB) to a booking: multipart with `file`, `type` and (for a person's papers) `travelerId`. */
  @Post('bookings/:reference/documents')
  @HttpCode(201)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1 } }))
  upload(
    @CurrentUser() actor: StaffPrincipal,
    @Param('reference', { schema: referenceSchema }) reference: string,
    @UploadedFile() file: { buffer: Buffer; originalname?: string } | undefined,
    @Body({ schema: uploadFieldsSchema }) fields: Out<typeof uploadFieldsSchema>,
  ) {
    return this.documents.upload(actor, reference, file, fields);
  }

  @Get('documents/:id/file')
  async file(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: documentIdSchema }) id: string) {
    const { file, mimeType, name } = await this.documents.open(actor, id);
    return new Response(Readable.toWeb(file.body) as ReadableStream, {
      headers: {
        'content-type': mimeType,
        'content-length': String(file.size),
        'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
      },
    });
  }

  @Post('documents/:id/decision')
  @HttpCode(200)
  decide(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: documentIdSchema }) id: string, @Body({ schema: decisionSchema }) body: Out<typeof decisionSchema>) {
    return this.documents.decide(actor, id, body);
  }

  @Delete('documents/:id')
  remove(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: documentIdSchema }) id: string) {
    return this.documents.remove(actor, id);
  }
}
