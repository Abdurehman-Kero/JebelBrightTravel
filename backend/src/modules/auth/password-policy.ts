// What makes a staff password acceptable. The advice of NIST SP 800-63B and OWASP: length matters most, no forced mixes of
// letters and symbols, and the passwords everyone tries first are refused. Staff sign in from a keyboard or a phone all day,
// so the rules stay short and the messages say exactly what to change.

export const MIN_PASSWORD_LENGTH = 10;
/** scrypt reads at most 4 KiB; a lower limit also stops silly requests. */
export const MAX_PASSWORD_LENGTH = 128;

export type PasswordProblem = 'too_short' | 'too_long' | 'common' | 'contains_email' | 'same_character' | 'same_as_current';

// The first passwords every guessing attack tries (shortened lists of the most used ones), plus words of this business.
const COMMON = new Set([
  'password', 'password1', 'password12', 'password123', 'password1234', 'passw0rd', 'p@ssw0rd', 'qwertyuiop', 'qwerty123', 'qwerty1234',
  '1234567890', '12345678910', '0123456789', '1q2w3e4r5t', '1qaz2wsx3e', 'iloveyou12', 'welcome123', 'welcome1234', 'letmein123', 'admin12345',
  'administrator', 'abcd123456', 'abc1234567', 'changeme123', 'changeme', 'jebelbright', 'jebelbright1', 'jebelbright123', 'jebelbright2026',
  'jebel-dev-password', 'umrah12345', 'hajj123456', 'mecca12345', 'bismillah1', 'bismillah12', 'allahuakbar', 'mashallah1', 'ethiopia123',
  'addisababa1', 'addisababa12', 'travel12345', 'staff12345', 'agency12345',
]);

/** Letters and digits only, lower case, so "Pass-Word 123" and "password123" count as the same. */
const squash = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Everything wrong with a new password (an empty list means it is acceptable). */
export function passwordProblems(password: string, context: { email?: string; current?: string } = {}): PasswordProblem[] {
  const problems: PasswordProblem[] = [];
  const length = Array.from(password).length;
  if (length < MIN_PASSWORD_LENGTH) problems.push('too_short');
  if (length > MAX_PASSWORD_LENGTH) problems.push('too_long');

  const squashed = squash(password);
  if (COMMON.has(squashed) || COMMON.has(password.toLowerCase())) problems.push('common');
  if (length >= 2 && new Set(Array.from(password)).size === 1) problems.push('same_character');

  // Not the part of the email before the @ (people reuse it), when that part is long enough to be a real giveaway.
  const local = squash((context.email ?? '').split('@')[0] ?? '');
  if (local.length >= 4 && squashed.includes(local)) problems.push('contains_email');

  if (context.current !== undefined && password === context.current) problems.push('same_as_current');
  return problems;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; // no 0 O 1 l I: easy to read out over the phone

/**
 * A temporary password for a new or reset account: 16 characters in four groups ("Kq7M-t3Xv-9hFa-Wb2R"), about 93 bits.
 * It is shown once to the administrator and must be replaced by the person at their first sign-in.
 */
export function generateTemporaryPassword(randomInt: (max: number) => number): string {
  const groups: string[] = [];
  for (let group = 0; group < 4; group++) {
    groups.push(Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join(''));
  }
  return groups.join('-');
}
