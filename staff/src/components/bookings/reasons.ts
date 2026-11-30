import type { Dictionary } from "@/i18n/dictionaries/en";
import type { LostReason } from "./types";

export const lostReasons = ["price_too_high", "chose_other_agency", "changed_plans", "no_answer", "other"] as const satisfies readonly LostReason[];

/** The words for a lost or cancelled reason (they are the Reports screen's, so the two always agree). */
export function reasonText(reports: Dictionary["office"]["reports"], reason: string | null | undefined): string {
  const names: Record<string, string> = {
    price_too_high: reports.reasonPriceTooHigh,
    chose_other_agency: reports.reasonChoseOther,
    changed_plans: reports.reasonChangedPlans,
    no_answer: reports.reasonNoAnswer,
    other: reports.reasonOther,
  };
  return (reason && names[reason]) || reports.reasonOther;
}
