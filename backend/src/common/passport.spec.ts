import { passportStatus } from './passport.js';

const now = new Date('2026-11-29T10:00:00Z');
const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe('passportStatus', () => {
  it('is missing without a number or without an expiry date', () => {
    expect(passportStatus({ passportNumber: null, passportExpiry: day('2030-01-01') }, now)).toBe('missing');
    expect(passportStatus({ passportNumber: '  ', passportExpiry: day('2030-01-01') }, now)).toBe('missing');
    expect(passportStatus({ passportNumber: 'EP1234567', passportExpiry: null }, now)).toBe('missing');
  });

  it('is expired once the day has passed, and still fine on the last day', () => {
    expect(passportStatus({ passportNumber: 'EP1', passportExpiry: day('2026-11-28') }, now)).toBe('expired');
    expect(passportStatus({ passportNumber: 'EP1', passportExpiry: day('2026-11-29') }, now)).toBe('expiring'); // ends today: valid but about to end
  });

  it('flags a passport that ends within six months, and not one that ends later', () => {
    expect(passportStatus({ passportNumber: 'EP1', passportExpiry: day('2027-05-28') }, now)).toBe('expiring');
    expect(passportStatus({ passportNumber: 'EP1', passportExpiry: day('2027-05-29') }, now)).toBe('ok'); // exactly six months left
    expect(passportStatus({ passportNumber: 'EP1', passportExpiry: day('2029-06-15') }, now)).toBe('ok');
  });
});
