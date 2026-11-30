/**
 * Rows as a CSV file that Excel opens correctly: a byte-order mark (so Ethiopic and Arabic names stay readable), CRLF line ends and
 * quoted cells. A cell that starts with `=`, `+`, `-`, `@` or a tab would be run as a formula by Excel (a name typed by a customer
 * must never do that), so it gets a single quote in front, which Excel hides.
 */
export type CsvCell = string | number | boolean | Date | null | undefined;

const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: CsvCell): string {
  if (value === null || value === undefined) return '';
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (typeof value === 'string' && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: readonly (readonly CsvCell[])[]): string {
  return `﻿${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
}
