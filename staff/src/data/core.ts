// The preview's pure helpers that do not depend on the sample data, so screens that run in the browser can use them
// without pulling the whole sample dataset into the page.

import { stageOrder, type Booking, type StaffId, type StageId } from "./types";

/** The day the sample "happens" on. Only used to work out "in 13 days" and "expires today"; it is never shown. */
export const SAMPLE_TODAY = "2026-12-30";

/** The staff member using the preview. */
export const ME: StaffId = "hanan";

export type TimerState = "ok" | "soon" | "late";

/** A request waiting for a price turns amber after 20 minutes and red after 30 (docs/plan/04-staff-portal.md). */
export const timerState = (minutes: number): TimerState => (minutes >= 30 ? "late" : minutes >= 20 ? "soon" : "ok");

const stageList: readonly StageId[] = stageOrder;
/** Position of a stage in the normal order; -1 for "lost". */
export const stageIndex = (stage: StageId): number => stageList.indexOf(stage);
export const nextStage = (stage: StageId): StageId | null => {
  const i = stageIndex(stage);
  return i >= 0 && i < stageOrder.length - 1 ? stageOrder[i + 1] : null;
};

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const balance = (b: Booking): number => Math.max(0, (b.quote ?? 0) - b.paid);
export const paidPercent = (b: Booking): number => (b.quote ? Math.min(100, Math.round((b.paid / b.quote) * 100)) : 0);
