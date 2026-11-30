import { describe, expect, it } from 'vitest';
import { accessSummary, accessText } from './access-text.js';
import { staffAreas, staffLanguages, staffRoles } from './vocabulary.js';

describe('access text', () => {
  it('describes every role and every area in every Staff Portal language', () => {
    for (const language of staffLanguages) {
      const text = accessText[language];
      expect(Object.keys(text.roles).sort(), language).toEqual([...staffRoles].sort());
      expect(Object.keys(text.areas).sort(), language).toEqual(['work', 'settings', ...staffAreas].sort());
      for (const role of staffRoles) {
        expect(text.roles[role].name.trim(), `${language} ${role}`).not.toBe('');
        expect(text.roles[role].description.trim(), `${language} ${role}`).not.toBe('');
      }
      for (const entry of Object.values(text.areas)) {
        expect(entry.name.trim(), language).not.toBe('');
        expect(entry.hint.trim(), language).not.toBe('');
      }
    }
  });

  it('lists what a person can open: the daily work, then their areas; the CEO also gets the settings', () => {
    const names = (person: Parameters<typeof accessSummary>[1]) => accessSummary('en', person).map((entry) => entry.name);
    expect(names({ role: 'staff', areas: ['customers', 'payments'] })).toEqual(['Today, Inbox and Bookings', 'Customers', 'Payments']);
    expect(names({ role: 'staff', areas: [] })).toEqual(['Today, Inbox and Bookings']);
    expect(names({ role: 'admin', areas: [] })).toHaveLength(7);
    expect(names({ role: 'admin', areas: [] }).at(-1)).toBe('Settings and staff');
  });
});
