/** The agency works in Addis Ababa (UTC+3 all year, no daylight saving): "today" on the dashboard is its day. */
const OFFSET = 3 * 60 * 60_000;

/** The date in Addis Ababa as YYYY-MM-DD. */
export const addisDate = (now: Date): string => new Date(now.getTime() + OFFSET).toISOString().slice(0, 10);

/** The moment the current day began in Addis Ababa. */
export const startOfAddisDay = (now: Date): Date => new Date(Date.parse(`${addisDate(now)}T00:00:00.000Z`) - OFFSET);
