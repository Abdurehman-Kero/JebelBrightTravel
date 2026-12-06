import { MailProviderError, MailTransport, type MailMessage, type MailTransportResult, type MailTransportSendOptions } from '@nestjs/mail';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 15_000;

/** Brevo's own error text, from `{ code, message }`. */
function brevoError(text: string): { code?: string; message?: string } {
  try {
    const body = JSON.parse(text) as { code?: unknown; message?: unknown };
    return { code: typeof body.code === 'string' ? body.code : undefined, message: typeof body.message === 'string' ? body.message : undefined };
  } catch {
    return { message: text.slice(0, 200) || undefined };
  }
}

/**
 * Sends through Brevo's web API (`POST /v3/smtp/email`, port 443). Why not SMTP: Render's free web services refuse every outgoing SMTP port
 * (25, 465, 587), so Gmail's `smtp.gmail.com:465` times out there, while an ordinary HTTPS request is never blocked. Brevo's free plan sends
 * 300 emails a day and accepts one verified sender address (no domain needed to start). `MAIL_FROM`'s address must be that verified sender.
 */
export class BrevoTransport extends MailTransport {
  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    super();
    if (!apiKey) throw new TypeError('BrevoTransport needs an api key');
  }

  async send(message: MailMessage, { signal }: MailTransportSendOptions): Promise<MailTransportResult> {
    const named = (a: { name?: string; address: string }) => ({ email: a.address, ...(a.name ? { name: a.name } : {}) });
    const reply = message.replyTo[0];
    const body = {
      sender: named(message.from),
      to: message.to.map(named),
      ...(message.cc.length ? { cc: message.cc.map(named) } : {}),
      ...(message.bcc.length ? { bcc: message.bcc.map(named) } : {}),
      ...(reply ? { replyTo: named(reply) } : {}),
      subject: message.subject,
      ...(message.html !== undefined ? { htmlContent: message.html } : {}),
      ...(message.text !== undefined ? { textContent: message.text } : {}),
    };
    const response = await this.fetchImpl(BREVO_URL, {
      method: 'POST',
      headers: { 'api-key': this.apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    const text = await response.text();
    if (!response.ok) {
      const { code, message: detail } = brevoError(text);
      const retryAfter = Number(response.headers.get('retry-after'));
      throw new MailProviderError({ provider: 'brevo', status: response.status, providerCode: code, detail, ...(retryAfter > 0 ? { retryAfterMs: retryAfter * 1000 } : {}) });
    }
    let id: string | undefined;
    try {
      const parsed = JSON.parse(text) as { messageId?: unknown };
      id = typeof parsed.messageId === 'string' ? parsed.messageId : undefined;
    } catch {
      // Brevo answered 2xx: the message was accepted whatever the body says.
    }
    return { accepted: message.envelope.to, providerMessageId: id };
  }
}
