/**
 * What to look for inside the saved phone numbers when someone types a phone into a search box (empty when there are too few digits to mean a
 * phone). Phones are saved in international form ("+251922200001"), but people type "0922 200 001": the digits as typed are tried, and also
 * without the one leading zero (the trunk "0", or the first zero of "00251..."), so the number is found however it was written, and a typed
 * piece of the middle or the end ("0000106") still matches as before.
 */
export function phoneSearchDigits(text: string): string[] {
  const digits = text.replace(/\D/g, '');
  if (digits.length < 3) return [];
  const withoutZero = digits.startsWith('00') ? digits.slice(2) : digits.startsWith('0') ? digits.slice(1) : null;
  return withoutZero && withoutZero.length >= 3 ? [digits, withoutZero] : [digits];
}
