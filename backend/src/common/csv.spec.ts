import { toCsv } from './csv.js';

describe('toCsv', () => {
  it('writes a byte-order mark, CRLF line ends and plain cells as they are', () => {
    expect(toCsv([['Name', 'Seats'], ['Abdi', 3]])).toBe('﻿Name,Seats\r\nAbdi,3\r\n');
  });

  it('quotes cells with commas, quotes or line breaks, and doubles the quotes', () => {
    expect(toCsv([['a,b', 'say "hi"', 'two\nlines']])).toBe('﻿"a,b","say ""hi""","two\nlines"\r\n');
  });

  it('writes empty cells for null and undefined, dates as ISO text, booleans as words', () => {
    expect(toCsv([[null, undefined, new Date('2027-01-12T00:00:00Z'), true]])).toBe('﻿,,2027-01-12T00:00:00.000Z,true\r\n');
  });

  it('keeps Ethiopic and Arabic text as it is', () => {
    expect(toCsv([['አበበ', 'محمد']])).toBe('﻿አበበ,محمد\r\n');
  });

  it('defuses a text that Excel would run as a formula', () => {
    expect(toCsv([['=HYPERLINK("http://evil")', '+1', '-2', '@SUM(A1)', '\tx']])).toBe('﻿"\'=HYPERLINK(""http://evil"")",\'+1,\'-2,\'@SUM(A1),\'\tx\r\n');
    expect(toCsv([[-5]])).toBe('﻿-5\r\n'); // a real number is not text and stays a number
  });
});
