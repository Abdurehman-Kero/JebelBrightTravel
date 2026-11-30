import { resolve } from 'node:path';
import { LocalDisk } from '@nestjs/storage';
import type { PrismaClient } from '../../src/generated/prisma/client.js';

/** A one-page PDF that says SAMPLE, built with correct offsets so any viewer opens it. */
export function samplePdf(label: string): Buffer {
  const text = label.replace(/[()\\]/g, ' ').slice(0, 60);
  const stream = `BT /F1 28 Tf 72 700 Td (SAMPLE: ${text}) Tj ET\nBT /F1 12 Tf 72 670 Td (Invented document for development. Not a real file.) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

/**
 * The sample bookings have sample document rows (`sample/<reference>/<n>.pdf`). This writes a real one-page PDF for each into the private
 * documents folder, so "Open" works in development. Development only; it never touches a file that exists.
 */
export async function seedSampleDocumentFiles(prisma: PrismaClient, options: { storageRoot?: string } = {}): Promise<number> {
  const disk = new LocalDisk({ root: resolve(options.storageRoot ?? process.env.STORAGE_ROOT ?? './storage', 'documents') });
  const rows = await prisma.document.findMany({ where: { fileKey: { startsWith: 'sample/' } }, include: { traveler: { select: { fullName: true } }, booking: { select: { reference: true } } } });
  let written = 0;
  for (const row of rows) {
    const exists = await disk.get(row.fileKey).then(
      (file) => {
        file.body.destroy();
        return true;
      },
      () => false,
    );
    if (exists) continue;
    const pdf = samplePdf(`${row.type} ${row.traveler?.fullName ?? row.booking?.reference ?? ''}`);
    await disk.put(row.fileKey, pdf, { contentType: 'application/pdf', cacheControl: 'private, no-store' });
    await prisma.document.update({ where: { id: row.id }, data: { sizeBytes: pdf.length, originalName: `${row.type}-sample.pdf` } });
    written += 1;
  }
  return written;
}
