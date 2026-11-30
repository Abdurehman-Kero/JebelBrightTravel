import { accessText, staffLanguages } from '@jebel/shared';
import { buildInviteEmail } from './invite-email.js';

const link = 'https://staff.example.com/invite/abcDEF123_-abcDEF123_-abcDEF123_-abcDEF123_-?lang=en';
// The HTML body escapes & < > " and ' (Afaan Oromoo writes ' inside words), so look for the escaped text there.
const asHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

describe('buildInviteEmail', () => {
  it('writes the link, the role and exactly what the person can open, in every language', () => {
    for (const language of staffLanguages) {
      const email = buildInviteEmail({ language, name: 'Hanan Abdi', role: 'staff', areas: ['customers', 'payments'], link, days: 7 });
      const text = accessText[language];
      expect(email.subject, language).not.toBe('');
      for (const [kind, body] of [['text', email.text], ['html', email.html]] as const) {
        const has = (needle: string) => body.includes(kind === 'html' ? asHtml(needle) : needle);
        expect(has(link), `${language} link`).toBe(true);
        expect(has('Hanan Abdi'), `${language} name`).toBe(true);
        expect(has(text.roles.staff.name), `${language} role`).toBe(true);
        expect(has(text.roles.staff.description), `${language} role description`).toBe(true);
        for (const key of ['work', 'customers', 'payments'] as const) expect(has(text.areas[key].name), `${language} ${key}`).toBe(true);
        // Areas they were not given are not described: the email must not promise what the account cannot do.
        for (const key of ['umrah_hajj', 'website', 'reports', 'settings'] as const) expect(has(text.areas[key].name), `${language} ${key}`).toBe(false);
      }
    }
  });

  it('describes everything for an admin, settings included', () => {
    const email = buildInviteEmail({ language: 'en', name: 'Kero', role: 'admin', areas: [], link, days: 7 });
    for (const key of ['work', 'customers', 'umrah_hajj', 'payments', 'website', 'reports', 'settings'] as const) expect(email.text).toContain(accessText.en.areas[key].name);
    expect(email.text).toContain(accessText.en.roles.admin.name);
  });

  it('says how long the link works, and writes Arabic right to left', () => {
    expect(buildInviteEmail({ language: 'en', name: 'A B', role: 'staff', areas: [], link, days: 7 }).text).toContain('7 days');
    expect(buildInviteEmail({ language: 'ar', name: 'A B', role: 'staff', areas: [], link, days: 7 }).html).toContain('dir="rtl"');
    expect(buildInviteEmail({ language: 'en', name: 'A B', role: 'staff', areas: [], link, days: 7 }).html).toContain('dir="ltr"');
  });

  it('cannot be made to carry markup through a name', () => {
    const email = buildInviteEmail({ language: 'en', name: '<img src=x onerror=alert(1)> "Bob"', role: 'staff', areas: [], link, days: 7 });
    expect(email.html).not.toContain('<img');
    expect(email.html).toContain('&lt;img src=x onerror=alert(1)&gt; &quot;Bob&quot;');
    expect(email.text).toContain('<img src=x onerror=alert(1)> "Bob"'); // plain text is not HTML: nothing to escape there
  });
});
