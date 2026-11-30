import { describe, expect, it } from 'vitest';
import { pickText, missingLanguages, translatedTextSchema } from './translated.js';
import * as vocabulary from './vocabulary.js';

const lists = Object.entries(vocabulary).filter(([, value]) => Array.isArray(value)) as [string, readonly string[]][];

describe('vocabulary', () => {
  it('has lists, each with no repeated and no empty value, written in lower case words', () => {
    expect(lists.length).toBeGreaterThan(20);
    for (const [name, values] of lists) {
      expect(values.length, name).toBeGreaterThan(0);
      expect(new Set(values).size, `${name} repeats a value`).toBe(values.length);
      for (const value of values) expect(value, `${name}: ${value}`).toMatch(/^[a-z]+(_[a-z]+)*$/);
    }
  });

  it('keeps the interface languages inside the customer languages, and English first', () => {
    expect(vocabulary.languages[0]).toBe('en');
    for (const language of vocabulary.staffLanguages) expect(vocabulary.languages).toContain(language);
    expect(vocabulary.defaultLanguage).toBe('en');
    expect(vocabulary.rtlLanguages).toEqual(['ar']);
  });

  it('has a FAQ topic for the general questions and one per service page (the topic is stored as the service key)', () => {
    expect(vocabulary.faqTopics[0]).toBe('general');
    for (const topic of vocabulary.faqTopics.slice(1)) expect(vocabulary.serviceKeys, topic).toContain(topic);
  });

  it('knows how every service is sold', () => {
    expect(Object.keys(vocabulary.serviceSaleModes).sort()).toEqual([...vocabulary.serviceKeys].sort());
    expect(vocabulary.serviceSaleModes.umrah).toBe('package');
    expect(vocabulary.serviceSaleModes.hajj).toBe('preregistration');
    expect(vocabulary.serviceSaleModes.flight).toBe('price_request');
  });
});

describe('translated text', () => {
  const text = { en: 'Umrah', ar: 'العمرة', om: '  ' };

  it('falls back to English when a language has no text', () => {
    expect(pickText(text, 'ar')).toBe('العمرة');
    expect(pickText(text, 'om')).toBe('Umrah'); // blank counts as missing
    expect(pickText(text, 'ti')).toBe('Umrah');
    expect(pickText(text, 'en')).toBe('Umrah');
  });

  it('lists the languages still to translate', () => {
    expect(missingLanguages(text)).toEqual(['om', 'am', 'so', 'ti']);
    expect(missingLanguages({ en: 'x', om: 'a', am: 'b', ar: 'c', so: 'd', ti: 'e' })).toEqual([]);
  });

  it('requires English and rejects unknown languages', () => {
    expect(translatedTextSchema.safeParse({ en: 'Hello' }).success).toBe(true);
    expect(translatedTextSchema.safeParse({ en: '  ' }).success).toBe(false);
    expect(translatedTextSchema.safeParse({ om: 'Akkam' }).success).toBe(false);
    expect(translatedTextSchema.safeParse({ en: 'Hello', fr: 'Bonjour' }).success).toBe(false);
  });

  it('has two roles: the CEO (admin) and everyone else (staff)', () => {
    expect(vocabulary.staffRoles).toEqual(['admin', 'staff']);
  });

  const staff = (...areas: vocabulary.StaffArea[]) => ({ role: 'staff' as const, areas });
  const admin = { role: 'admin' as const, areas: [] };

  it('lets the CEO open everything, even when no area is listed for them', () => {
    for (const area of [...vocabulary.staffAreas, ...vocabulary.adminOnlyAreas, 'inbox', 'bookings', 'today']) expect(vocabulary.canAccess(admin, area)).toBe(true);
  });

  it('gives a new staff member the daily work, the default areas and the website content, and nothing about money or reports', () => {
    const fresh = staff(...vocabulary.defaultStaffAreas);
    expect(vocabulary.defaultStaffAreas).toEqual(['customers', 'umrah_hajj', 'website']);
    for (const area of ['today', 'inbox', 'bookings', 'new-booking', 'customers', 'umrah_hajj', 'website']) expect(vocabulary.canAccess(fresh, area), area).toBe(true);
    for (const area of ['payments', 'reports', 'settings']) expect(vocabulary.canAccess(fresh, area), area).toBe(false);
  });

  it('lets the CEO switch each choosable area on or off for a person, but never hand out the settings', () => {
    expect(vocabulary.canAccess(staff('payments'), 'payments')).toBe(true);
    expect(vocabulary.canAccess(staff('payments'), 'website')).toBe(false);
    expect(vocabulary.canAccess(staff('website'), 'website')).toBe(true);
    expect(vocabulary.canAccess(staff(), 'customers')).toBe(false); // switched off
    for (const area of vocabulary.staffAreas) expect(vocabulary.canAccess(staff(...vocabulary.staffAreas), 'settings'), area).toBe(false);
  });
});
