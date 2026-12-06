import { randomBytes } from 'node:crypto';
import { languages, type TranslatedText } from '@jebel/shared';
import { Prisma } from '../../generated/prisma/client.js';
import type { StoredImage } from './media.service.js';

/** A list of short lines in every language that has them ("what the experience includes"), as `packages.inclusions` keeps it. */
export type TranslatedLines = { en: string[] } & Partial<Record<(typeof languages)[number], string[]>>;

/** "One per line", as the Staff Portal types it, to a list per language. A language without lines is left out. */
export function toLines(text: TranslatedText | null): TranslatedLines | [] {
  if (!text) return [];
  const entries = languages.map((language) => [language, (text[language] ?? '').split('\n').map((line) => line.trim()).filter(Boolean)] as const).filter(([, lines]) => lines.length > 0);
  const result = Object.fromEntries(entries) as Partial<TranslatedLines>;
  return result.en ? (result as TranslatedLines) : [];
}

/** The stored lists, or null when there are none (a new package keeps an empty array). */
export function linesOf(value: unknown): TranslatedLines | null {
  const lists = value as Partial<TranslatedLines> | null;
  return lists && !Array.isArray(lists) && Array.isArray(lists.en) && lists.en.length > 0 ? (lists as TranslatedLines) : null;
}

/** The same lists as "one per line" texts, for the portal's form. */
export function textOfLines(value: unknown): TranslatedText | null {
  const lists = linesOf(value);
  return lists ? (Object.fromEntries(Object.entries(lists).map(([language, lines]) => [language, (lines ?? []).join('\n')])) as TranslatedText) : null;
}

/** An optional translated column: null unless it has English. */
export const optionalTranslation = (value: unknown): TranslatedText | null => {
  const english = (value as { en?: unknown } | null)?.en;
  return typeof english === 'string' && english.trim() !== '' ? (value as TranslatedText) : null;
};
/** What to write to an optional JSON column: the value, or the database's NULL to empty it. */
export const jsonOrNull = (value: TranslatedText | null) => (value ? (value as Prisma.InputJsonObject) : Prisma.DbNull);

/** Ratings are kept in tenths (48 is 4.8), so they are exact. */
export const toTenths = (rating: number | null) => (rating === null ? null : Math.round(rating * 10));
export const fromTenths = (tenths: number | null) => (tenths === null ? null : tenths / 10);

/** The address of a tour's page: the record's name without the "tour-" every tour starts with. */
export const tourSlug = (slug: string) => slug.replace(/^tour-/, '');

export const photoOf = (asset: { id: string; fileKey: string; width: number | null; height: number | null } | null | undefined): StoredImage | null =>
  asset ? { id: asset.id, key: asset.fileKey, width: asset.width ?? 0, height: asset.height ?? 0 } : null;

/** The address-like name a new package gets: readable, and never the same twice. */
export const newPackageSlug = (prefix: string, title: string) =>
  `${prefix}-${title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item'}-${randomBytes(3).toString('hex')}`;
