import type { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.js';

/** Whether any real mail service is set up (Brevo's web API or an SMTP server). Without one, emails are not sent. */
export function mailIsSetUp(config: ConfigService<Env, true>): boolean {
  return Boolean(config.get('BREVO_API_KEY', { infer: true }) || config.get('SMTP_URL', { infer: true }));
}
