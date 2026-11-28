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
});
