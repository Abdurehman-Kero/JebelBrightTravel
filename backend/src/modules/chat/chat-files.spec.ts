import { cleanFileName, detectFile, detectVoice } from './chat-files.js';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const pdf = Buffer.from('%PDF-1.7\n');
const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81]);
const exe = Buffer.from('MZ\x90\x00\x03\x00\x00\x00', 'latin1');

describe('chat files', () => {
  it('accepts a file only when its first bytes agree with its name', () => {
    expect(detectFile(png, 'photo.PNG')).toEqual({ mime: 'image/png', ext: 'png', image: true });
    expect(detectFile(pdf, 'ticket.pdf')).toEqual({ mime: 'application/pdf', ext: 'pdf', image: false });
    expect(detectFile(png, 'photo.pdf')).toBeNull();
    expect(detectFile(pdf, 'photo.png')).toBeNull();
  });

  it('refuses programs, pages and anything not on the list, whatever they are called', () => {
    expect(detectFile(exe, 'setup.exe')).toBeNull();
    expect(detectFile(exe, 'holiday.txt')).toBeNull(); // a program renamed to .txt has zero bytes
    expect(detectFile(Buffer.from('<script>alert(1)</script>'), 'page.html')).toBeNull();
    expect(detectFile(Buffer.from('<svg/>'), 'logo.svg')).toBeNull();
    expect(detectFile(png, 'noextension')).toBeNull();
    expect(detectFile(Buffer.alloc(0), 'empty.txt')).toBeNull();
    expect(detectFile(Buffer.from('constructor'), 'constructor')).toBeNull();
  });

  it('accepts plain text, and office files by their container', () => {
    expect(detectFile(Buffer.from('name,phone\nHanan,0922'), 'list.csv')?.mime).toBe('text/csv');
    expect(detectFile(Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14]), 'quote.docx')?.ext).toBe('docx');
    expect(detectFile(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), 'old.xls')?.mime).toBe('application/vnd.ms-excel');
  });

  it('reads a voice note from its container, not from a name', () => {
    expect(detectVoice(webm)).toEqual({ mime: 'audio/webm', ext: 'webm', image: false });
    expect(detectVoice(Buffer.from('OggS\0\u0002'))?.mime).toBe('audio/ogg');
    expect(detectVoice(Buffer.from('\0\0\0\u0020ftypM4A '))?.mime).toBe('audio/mp4');
    expect(detectVoice(png)).toBeNull();
    expect(detectVoice(pdf)).toBeNull();
  });

  it('cleans a name: no folders, no control characters, long names keep their ending', () => {
    expect(cleanFileName('C:\\Users\\me\\ticket.pdf')).toBe('ticket.pdf');
    expect(cleanFileName('../../etc/passwd.txt')).toBe('passwd.txt');
    expect(cleanFileName('a\u0000b\nc.pdf')).toBe('abc.pdf');
    expect(cleanFileName('   ')).toBeNull();
    const long = cleanFileName(`${'x'.repeat(300)}.pdf`)!;
    expect(long).toHaveLength(120);
    expect(long.endsWith('.pdf')).toBe(true);
  });
});

describe('parseRange', () => {
  it('reads the three forms of a Range header, and refuses what is past the end', async () => {
    const { parseRange } = await import('./chat.controller.js');
    expect(parseRange('bytes=0-', 100)).toEqual({ start: 0 });
    expect(parseRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 });
    expect(parseRange('bytes=90-500', 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange('bytes=-20', 100)).toEqual({ suffix: 20 });
    expect(parseRange('bytes=100-', 100)).toBe('invalid');
    expect(parseRange('bytes=-0', 100)).toBe('invalid');
    expect(parseRange(undefined, 100)).toBeUndefined();
    expect(parseRange('items=1-2', 100)).toBeUndefined();
    expect(parseRange('bytes=0-1,5-6', 100)).toBeUndefined();
  });
});
