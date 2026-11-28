// Money is a whole number of SANTIM (1 birr = 100 santim). The database column is a BigInt; in code an amount is a plain
// number, which is exact up to 9 000 000 000 000 birr, far beyond any booking. Decimals never hold money.

export const SANTIM_PER_BIRR = 100;

/** Birr (for example 185000 or 18.5) to whole santim. */
export function birrToSantim(birr: number): number {
  if (!Number.isFinite(birr)) throw new RangeError('birr must be a finite number');
  return Math.round(birr * SANTIM_PER_BIRR);
}

export function santimToBirr(santim: number): number {
  return santim / SANTIM_PER_BIRR;
}

/** A database BigInt amount as a number; refuses amounts that would lose precision. */
export function santimFromBigInt(value: bigint): number {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount)) throw new RangeError(`amount ${value} is too large to handle as a number`);
  return amount;
}

/** A number of santim as the BigInt the database stores; refuses fractions. */
export function santimToBigInt(santim: number): bigint {
  if (!Number.isSafeInteger(santim)) throw new RangeError('santim must be a whole number');
  return BigInt(santim);
}

/** "185,000 ETB" (whole birr) or "185,000.50 ETB" when there are santim. Digits are always 0-9 and the grouping is a comma. */
export function formatBirr(santim: number): string {
  const sign = santim < 0 ? '-' : '';
  const abs = Math.abs(santim);
  const birr = Math.floor(abs / SANTIM_PER_BIRR);
  const rest = abs % SANTIM_PER_BIRR;
  const whole = String(birr).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${whole}${rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`} ETB`;
}

/** What is still to pay: the agreed total less the verified payments, never below zero. */
export function balanceSantim(total: number | null, paid: number): number {
  return Math.max(0, (total ?? 0) - paid);
}
