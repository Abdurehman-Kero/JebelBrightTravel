import { z } from 'zod';

const ETHIOPIA = '251';

/**
 * A phone number in international format ("+251912289996"), or null when it cannot be one. Accepts what people type:
 * "0912 289 996", "+251 91 228 9996", "251912289996", "00251912289996", "912289996", and numbers from abroad
 * ("+966 5 5123 4567", "0044 20 7946 0958"). Letters, extensions and numbers outside 8 to 15 digits are refused.
 */
export function normalizePhone(input: string): string | null {
  const text = input.trim();
  if (!text || /[^\d\s()+.-]/.test(text)) return null;
  const hasPlus = text.startsWith('+');
  const digits = text.replace(/\D/g, '');

  let international: string;
  if (hasPlus) international = digits;
  else if (digits.startsWith('00')) international = digits.slice(2);
  else if (/^0\d{9}$/.test(digits)) international = ETHIOPIA + digits.slice(1); // 0912..., 0116...
  else if (/^[79]\d{8}$/.test(digits)) international = ETHIOPIA + digits; // 912289996
  else international = digits; // 251912289996 or another country code typed without the plus sign

  if (!/^[1-9]\d{7,14}$/.test(international)) return null;
  // Ethiopian numbers have exactly nine digits after the country code.
  if (international.startsWith(ETHIOPIA) && international.length !== ETHIOPIA.length + 9) return null;
  return `+${international}`;
}

export const isInternationalPhone = (value: string): boolean => /^\+[1-9]\d{7,14}$/.test(value);

/** zod: any typed phone number, parsed to the international format. */
export const phoneSchema = z
  .string()
  .transform((value, context) => {
    const phone = normalizePhone(value);
    if (phone === null) {
      context.addIssue({ code: 'custom', message: 'Enter a valid phone number' });
      return z.NEVER;
    }
    return phone;
  });
