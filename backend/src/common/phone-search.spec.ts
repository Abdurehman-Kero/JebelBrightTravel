import { describe, expect, it } from 'vitest';
import { phoneSearchDigits } from './phone-search.js';

describe('phoneSearchDigits', () => {
  it('also tries a local number without its leading zero, so it is found inside +251...', () => {
    expect(phoneSearchDigits('0922200001')).toEqual(['0922200001', '922200001']);
    expect(phoneSearchDigits('0922 200 001')).toEqual(['0922200001', '922200001']);
    expect(phoneSearchDigits('922200001')).toEqual(['922200001']);
  });

  it('keeps the country code of a number typed in full, and drops the "00" of an international prefix', () => {
    expect(phoneSearchDigits('+251 922 200 001')).toEqual(['251922200001']);
    expect(phoneSearchDigits('00251922200001')).toEqual(['00251922200001', '251922200001']);
  });

  it('keeps a piece of the number that happens to start with zeros', () => {
    expect(phoneSearchDigits('00103')).toEqual(['00103', '103']);
  });

  it('gives nothing for text that is not a phone', () => {
    expect(phoneSearchDigits('E2E Anwar')).toEqual([]);
    expect(phoneSearchDigits('09')).toEqual([]);
    expect(phoneSearchDigits('')).toEqual([]);
  });
});
