import type { ConfigService } from '@nestjs/config';
import type { Mailer } from '@nestjs/mail';
import type { Env } from '../../config/env.js';
import { alertText, RequestAlert } from './request-alert.js';

const request = { reference: 'JB-26-483920', service: 'umrah', name: 'Abdi Hassan', phone: '+251912289996', language: 'om', callTime: 'evening', details: 'Umrah, 3 adults' };

function make(settings: Partial<Record<string, unknown>>) {
  const send = vi.fn().mockResolvedValue(undefined);
  const config = { get: (key: string) => ({ STAFF_PORTAL_URL: 'https://staff.example.com', NODE_ENV: 'test', ...settings })[key] } as unknown as ConfigService<Env, true>;
  return { alert: new RequestAlert(config, { send } as unknown as Mailer), send };
}

describe('RequestAlert', () => {
  it('says what was asked and where to answer it', () => {
    const text = alertText(request, 'https://staff.example.com/inbox');
    for (const part of ['JB-26-483920', 'Abdi Hassan', '+251912289996', 'Umrah, 3 adults', 'https://staff.example.com/inbox']) expect(text).toContain(part);
  });

  it('emails everyone the CEO chose, once, when a mail server is set', async () => {
    const { alert, send } = make({ REQUEST_NOTIFY_EMAILS: ['ceo@example.com', 'sales@example.com'], SMTP_URL: 'smtp://x' });
    await alert.send(request);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]![0]).toMatchObject({ to: [{ address: 'ceo@example.com' }, { address: 'sales@example.com' }], subject: 'New request JB-26-483920: umrah' });
  });

  it('sends nothing without addresses or without a mail server, and never fails when the mail server does', async () => {
    const none = make({ REQUEST_NOTIFY_EMAILS: [], SMTP_URL: 'smtp://x' });
    await none.alert.send(request);
    expect(none.send).not.toHaveBeenCalled();
    const noSmtp = make({ REQUEST_NOTIFY_EMAILS: ['ceo@example.com'] });
    await noSmtp.alert.send(request);
    expect(noSmtp.send).not.toHaveBeenCalled();
    const broken = make({ REQUEST_NOTIFY_EMAILS: ['ceo@example.com'], SMTP_URL: 'smtp://x' });
    broken.send.mockRejectedValue(new Error('connection refused'));
    await expect(broken.alert.send(request)).resolves.toBeUndefined();
  });
});
