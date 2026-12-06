import { describe, expect, it } from 'vitest';
import { mailSender } from './mail-sender.js';

const gmail = 'smtps://jebelbright%40gmail.com:app-password@smtp.gmail.com:465';

describe('mailSender', () => {
  it('sends as the Gmail account when MAIL_FROM names another address, and sends replies to MAIL_FROM', () => {
    expect(mailSender(gmail, 'Jebel Bright Travel <no-reply@jebelbrighttravel.com>')).toEqual({
      from: 'Jebel Bright Travel <jebelbright@gmail.com>',
      replyTo: 'no-reply@jebelbrighttravel.com',
    });
  });

  it('keeps MAIL_FROM when it already is the Gmail account (any letter case)', () => {
    expect(mailSender(gmail, 'Jebel Bright Travel <JebelBright@gmail.com>')).toEqual({ from: 'Jebel Bright Travel <JebelBright@gmail.com>' });
  });

  it('works with a bare address', () => {
    expect(mailSender(gmail, 'office@example.com')).toEqual({ from: 'jebelbright@gmail.com', replyTo: 'office@example.com' });
  });

  it('leaves other mail servers and an unset server alone', () => {
    const from = 'Jebel <no-reply@jebelbrighttravel.com>';
    expect(mailSender('smtp://user:pw@mail.jebelbrighttravel.com:587', from)).toEqual({ from });
    expect(mailSender(undefined, from)).toEqual({ from });
    expect(mailSender('not a url', from)).toEqual({ from });
  });
});
