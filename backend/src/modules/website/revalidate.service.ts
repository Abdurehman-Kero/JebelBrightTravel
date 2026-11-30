import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.js';

/**
 * The shared secret used only while developing (`NODE_ENV=development`), so that `npm run dev` shows a saved change on the
 * website at once without any setup. The website's `/api/revalidate` has the same fallback (frontend/src/app/api/revalidate).
 * In production (and in tests) there is no fallback: set `REVALIDATE_SECRET` on both sides or nothing is sent.
 */
const DEVELOPMENT_SECRET = 'jebel-development-revalidate-secret';

/**
 * Tells the public website that content changed, so the pages that show it are rebuilt and the next visitor sees the
 * change within a second or two (the website's `POST /api/revalidate`, which expires cache tags).
 * It never fails the request that changed the content: if the website is down or no secret is set, the pages simply refresh
 * on their own timer a few minutes later.
 */
@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** Fire and forget: the admin's save does not wait for the website. */
  notify(...tags: string[]): void {
    void this.send(tags);
  }

  async send(tags: string[]): Promise<boolean> {
    const secret = this.config.get('REVALIDATE_SECRET', { infer: true }) ?? (this.config.get('NODE_ENV', { infer: true }) === 'development' ? DEVELOPMENT_SECRET : undefined);
    if (!secret) return false;
    try {
      const response = await fetch(`${this.config.get('FRONTEND_URL', { infer: true })}/api/revalidate`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
        body: JSON.stringify({ tags }),
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) this.logger.warn(`The website answered ${response.status} to a refresh of ${tags.join(', ')}`);
      return response.ok;
    } catch (error) {
      this.logger.warn(`Could not ask the website to refresh ${tags.join(', ')}: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }
}
