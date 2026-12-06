import { describe, expect, it, vi } from 'vitest';
import { MailProviderError, Mailer, InMemoryMailTransport, MailMessage } from '@nestjs/mail';
import { BrevoTransport } from './brevo-transport.js';

/** A real MailMessage, made the way the package makes it: through a Mailer with an in-memory transport. */
async function messageFor(options: { replyTo?: string }): Promise<MailMessage> {
  const transport = new InMemoryMailTransport();
  const mailer = new Mailer({ transport, from: 'Jebel Bright Travel <jebelbright@gmail.com>' } as never, transport, { publish: () => undefined } as never, {} as never);
  return mailer.render({ to: { name: 'Selam', address: 'selam@example.com' }, subject: 'Your link', text: 'Hello', html: '<p>Hello</p>', ...(options.replyTo ? { replyTo: options.replyTo } : {}) } as never) as Promise<MailMessage>;
}

const send = { signal: new AbortController().signal, attempt: 1 };

describe('BrevoTransport', () => {
  it('posts the message to Brevo over HTTPS with the api key', async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ messageId: '<abc@brevo>' }), { status: 201 }));
    const transport = new BrevoTransport('xkeysib-test-key', fetchImpl as unknown as typeof fetch);
    const result = await transport.send(await messageFor({ replyTo: 'office@example.com' }), send);
    expect(result).toMatchObject({ accepted: ['selam@example.com'], providerMessageId: '<abc@brevo>' });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect((init.headers as Record<string, string>)['api-key']).toBe('xkeysib-test-key');
    expect(JSON.parse(init.body as string)).toMatchObject({
      sender: { email: 'jebelbright@gmail.com', name: 'Jebel Bright Travel' },
      to: [{ email: 'selam@example.com', name: 'Selam' }],
      replyTo: { email: 'office@example.com' },
      subject: 'Your link',
      htmlContent: '<p>Hello</p>',
      textContent: 'Hello',
    });
  });

  it("turns Brevo's refusal into an error that says why", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ code: 'unauthorized', message: 'Key not found' }), { status: 401 }));
    const transport = new BrevoTransport('xkeysib-test-key', fetchImpl as unknown as typeof fetch);
    const error = await transport.send(await messageFor({}), send).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(MailProviderError);
    expect((error as Error).message).toContain('Key not found');
  });

  it('needs a key', () => {
    expect(() => new BrevoTransport('')).toThrow();
  });
});
