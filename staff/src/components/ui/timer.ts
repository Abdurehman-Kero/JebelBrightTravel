export type TimerState = "ok" | "soon" | "late";

/** A request waiting for a price turns amber after 20 minutes and red after 30 (docs/plan/04-staff-portal.md). */
export const timerState = (minutes: number): TimerState => (minutes >= 30 ? "late" : minutes >= 20 ? "soon" : "ok");
