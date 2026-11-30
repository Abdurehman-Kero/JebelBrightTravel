import { randomInt } from 'node:crypto';
import { generateTemporaryPassword, MAX_PASSWORD_LENGTH, passwordProblems } from './password-policy.js';

describe('passwordProblems', () => {
  it('accepts a long password that is not a known one, with no mix of characters demanded', () => {
    expect(passwordProblems('correct horse battery staple')).toEqual([]);
    expect(passwordProblems('ሰላም ለሁሉም ሰው ይሁን 2026')).toEqual([]);
    expect(passwordProblems('abcdefghijklmnop')).toEqual([]);
  });

  it('refuses a short password and an over-long one', () => {
    expect(passwordProblems('short9chr')).toContain('too_short');
    expect(passwordProblems('Ab3$Ab3$A')).toContain('too_short');
    expect(passwordProblems('x'.repeat(MAX_PASSWORD_LENGTH + 1) + 'y')).toContain('too_long');
    expect(passwordProblems('x'.repeat(MAX_PASSWORD_LENGTH - 1) + 'y')).not.toContain('too_long');
  });

  it('refuses the passwords everyone tries first, however they are written', () => {
    for (const bad of ['password123', 'Password123', 'PASSWORD-123', 'qwertyuiop', '1234567890', 'JebelBright2026', 'jebel-dev-password', 'welcome 1234']) {
      expect(passwordProblems(bad), bad).toContain('common');
    }
  });

  it('refuses one character repeated', () => {
    expect(passwordProblems('aaaaaaaaaaaa')).toContain('same_character');
    expect(passwordProblems('11111111111')).toContain('same_character');
  });

  it('refuses a password that holds the first part of the email', () => {
    expect(passwordProblems('hananabdi-2026-ok', { email: 'hanan.abdi@jebel.example' })).toContain('contains_email');
    expect(passwordProblems('my secret is HANAN ABDI', { email: 'hanan.abdi@jebel.example' })).toContain('contains_email');
    expect(passwordProblems('correct horse battery staple', { email: 'hanan.abdi@jebel.example' })).toEqual([]);
    // A very short local part would flag almost everything: it is not a giveaway.
    expect(passwordProblems('correct horse battery staple', { email: 'al@jebel.example' })).toEqual([]);
  });

  it('refuses keeping the current password', () => {
    expect(passwordProblems('correct horse battery staple', { current: 'correct horse battery staple' })).toEqual(['same_as_current']);
    expect(passwordProblems('correct horse battery staple', { current: 'something else entirely' })).toEqual([]);
  });

  it('lists every problem at once', () => {
    expect(passwordProblems('aaaa', { email: 'aaaa@x.test' })).toEqual(['too_short', 'same_character', 'contains_email']);
  });
});

describe('generateTemporaryPassword', () => {
  it('makes four groups of four readable characters', () => {
    const password = generateTemporaryPassword(randomInt);
    expect(password).toMatch(/^[A-HJ-NP-Za-km-z2-9]{4}(-[A-HJ-NP-Za-km-z2-9]{4}){3}$/);
  });

  it('never repeats, and always passes the rules for a chosen password', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const password = generateTemporaryPassword(randomInt);
      seen.add(password);
      expect(passwordProblems(password)).toEqual([]);
    }
    expect(seen.size).toBe(500);
  });

  it('uses the random source it is given', () => {
    expect(generateTemporaryPassword(() => 0)).toBe('AAAA-AAAA-AAAA-AAAA');
  });
});
