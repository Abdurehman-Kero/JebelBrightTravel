import type { TodayData } from "@/components/bookings/types";

/** The greeting follows the clock in Addis Ababa: morning until noon, afternoon until five, then evening. */
export const dayPart = (addisHour: number): "morning" | "afternoon" | "evening" => (addisHour < 12 ? "morning" : addisHour < 17 ? "afternoon" : "evening");

/** The date (YYYY-MM-DD) and the hour in Addis Ababa, the agency's clock (UTC+3 all year). */
export function addisNow(now: Date = new Date()): { date: string; hour: number } {
  const there = new Date(now.getTime() + 3 * 60 * 60_000);
  return { date: there.toISOString().slice(0, 10), hour: there.getUTCHours() };
}

export const TASK_ROWS = 3;

/**
 * "My tasks" shows three rows: the open ones, the longest wait first, and then what was finished today. A finished task always keeps one row, so
 * the day's progress stays visible however much is still open.
 */
export function taskRows(open: TodayData["tasks"], done: NonNullable<TodayData["completed"]>) {
  const waiting = [...open].sort((a, b) => (b.waitingMinutes ?? -1) - (a.waitingMinutes ?? -1)).slice(0, done.length > 0 ? TASK_ROWS - 1 : TASK_ROWS);
  return { waiting, finished: done.slice(0, TASK_ROWS - waiting.length) };
}

/** Whole hours and the minutes left over. */
export const splitMinutes = (total: number) => ({ h: Math.floor(total / 60), m: total % 60 });
