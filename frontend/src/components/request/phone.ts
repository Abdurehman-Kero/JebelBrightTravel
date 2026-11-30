/**
 * Whether the API will accept this as a phone number (the same rule as `normalizePhone` in the API's shared code): what people type
 * ("0912 289 996", "+251 91 228 9996", "912289996", numbers from abroad), 8 to 15 digits in all, and exactly nine after 251 for Ethiopia.
 */
export function isValidPhone(value: string): boolean {
  const text = value.trim();
  if (!text || /[^\d\s()+.-]/.test(text)) return false;
  const digits = text.replace(/\D/g, "");
  let international: string;
  if (text.startsWith("+")) international = digits;
  else if (digits.startsWith("00")) international = digits.slice(2);
  else if (/^0\d{9}$/.test(digits)) international = `251${digits.slice(1)}`;
  else if (/^[79]\d{8}$/.test(digits)) international = `251${digits}`;
  else international = digits;
  if (!/^[1-9]\d{7,14}$/.test(international)) return false;
  return !international.startsWith("251") || international.length === 12;
}
