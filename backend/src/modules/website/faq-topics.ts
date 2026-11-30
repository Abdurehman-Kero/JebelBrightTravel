import type { FaqTopic, ServiceKey } from '@jebel/shared';

/**
 * A question's topic as the website and the Staff Portal know it. The database keeps it as the service the question is about
 * (no service = the general questions); hotels and transport share one page, so a question stored for `transport` counts as `hotel`.
 */
export const topicOf = (key: ServiceKey | null): FaqTopic => (key === null ? 'general' : key === 'transport' ? 'hotel' : key);

/** The service column a topic is stored as. */
export const serviceOf = (topic: FaqTopic): ServiceKey | null => (topic === 'general' ? null : topic);
