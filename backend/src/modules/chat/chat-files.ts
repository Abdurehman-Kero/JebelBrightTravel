/** The biggest file or voice note a message may carry (a phone photo is 2 to 6 MB; five minutes of voice is well under 1 MB). */
export const MAX_CHAT_BYTES = 10 * 1024 * 1024;
/** The longest voice note the screen records, in seconds (the API only trusts the number up to this). */
export const MAX_VOICE_SECONDS = 15 * 60;

export type Detected = {
  mime: string;
  ext: string;
  /** A picture the screen can show inside the message. */
  image: boolean;
};

const startsWith = (b: Buffer, bytes: number[], at = 0) => b.length >= at + bytes.length && bytes.every((byte, index) => b[at + index] === byte);
const ascii = (b: Buffer, from: number, to: number) => b.toString('latin1', from, to);
/** Plain text has no zero bytes (a program or an image renamed to .txt has). */
const isText = (b: Buffer) => !b.subarray(0, 4096).includes(0);

const zip = (b: Buffer) => startsWith(b, [0x50, 0x4b, 0x03, 0x04]);
const ole = (b: Buffer) => startsWith(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const mp4 = (b: Buffer) => ascii(b, 4, 8) === 'ftyp';
const webm = (b: Buffer) => startsWith(b, [0x1a, 0x45, 0xdf, 0xa3]);
const ogg = (b: Buffer) => ascii(b, 0, 4) === 'OggS';
const wav = (b: Buffer) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WAVE';
const mp3 = (b: Buffer) => ascii(b, 0, 3) === 'ID3' || (b.length > 2 && b[0] === 0xff && (b[1]! & 0xe0) === 0xe0);

/** What a file may be: the extension decides the kind we accept, and the first bytes must agree with it (never the name alone, never the browser's word). */
const FILES: Record<string, { mime: string; image?: boolean; test: (b: Buffer) => boolean }> = {
  jpg: { mime: 'image/jpeg', image: true, test: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  jpeg: { mime: 'image/jpeg', image: true, test: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  png: { mime: 'image/png', image: true, test: (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
  webp: { mime: 'image/webp', image: true, test: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP' },
  gif: { mime: 'image/gif', image: true, test: (b) => ascii(b, 0, 4) === 'GIF8' },
  pdf: { mime: 'application/pdf', test: (b) => ascii(b, 0, 5) === '%PDF-' },
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', test: zip },
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', test: zip },
  pptx: { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', test: zip },
  odt: { mime: 'application/vnd.oasis.opendocument.text', test: zip },
  ods: { mime: 'application/vnd.oasis.opendocument.spreadsheet', test: zip },
  zip: { mime: 'application/zip', test: zip },
  doc: { mime: 'application/msword', test: ole },
  xls: { mime: 'application/vnd.ms-excel', test: ole },
  ppt: { mime: 'application/vnd.ms-powerpoint', test: ole },
  rtf: { mime: 'application/rtf', test: (b) => ascii(b, 0, 5) === '{\\rtf' },
  txt: { mime: 'text/plain', test: isText },
  csv: { mime: 'text/csv', test: isText },
  mp3: { mime: 'audio/mpeg', test: mp3 },
  m4a: { mime: 'audio/mp4', test: mp4 },
  wav: { mime: 'audio/wav', test: wav },
  ogg: { mime: 'audio/ogg', test: ogg },
  mp4: { mime: 'video/mp4', test: mp4 },
  mov: { mime: 'video/quicktime', test: mp4 },
  webm: { mime: 'video/webm', test: webm },
};

/** The file's type from its name and first bytes, or null when it is not one we accept. */
export function detectFile(buffer: Buffer, name: string | null): Detected | null {
  const ext = (name ?? '').split('.').pop()?.toLowerCase() ?? '';
  const kind = Object.hasOwn(FILES, ext) ? FILES[ext] : undefined;
  if (!kind || !buffer.length || !kind.test(buffer)) return null;
  return { mime: kind.mime, ext: ext === 'jpeg' ? 'jpg' : ext, image: kind.image === true };
}

/** A recording from the screen: the container is read from the first bytes (Chrome and Firefox make WebM or Ogg, Safari makes MP4), whatever it is called. */
export function detectVoice(buffer: Buffer): Detected | null {
  if (webm(buffer)) return { mime: 'audio/webm', ext: 'webm', image: false };
  if (ogg(buffer)) return { mime: 'audio/ogg', ext: 'ogg', image: false };
  if (mp4(buffer)) return { mime: 'audio/mp4', ext: 'm4a', image: false };
  if (wav(buffer)) return { mime: 'audio/wav', ext: 'wav', image: false };
  if (mp3(buffer)) return { mime: 'audio/mpeg', ext: 'mp3', image: false };
  return null;
}

/** A file name as text for the message: no folders, no control characters, not too long. */
export function cleanFileName(name: string | undefined): string | null {
  const base = (name ?? '').split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const text = base.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (text === '') return null;
  if (text.length <= 120) return text;
  const dot = text.lastIndexOf('.');
  return dot > 0 && text.length - dot <= 10 ? `${text.slice(0, 120 - (text.length - dot))}${text.slice(dot)}` : text.slice(0, 120);
}
