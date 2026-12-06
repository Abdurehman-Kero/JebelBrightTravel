import { CircleCheck, Clock, Hourglass, TriangleAlert } from "lucide-react";
import type { InboxRequest, InboxTab } from "@/components/office/types";
import { timerState } from "@/components/ui/timer";
import { fmt } from "@/i18n/format";
import { duration } from "@/i18n/time";
import type { InboxLabels } from "./types";

const looks = {
  red: "bg-danger-50 text-danger ring-danger/20",
  amber: "bg-warning-50 text-warning ring-warning/25",
  green: "bg-success-50 text-success ring-success/20",
  plain: "bg-blue-50 text-night ring-blue-100",
} as const;

/**
 * Where a card stands, in the top corner: how long a request has waited for contact (amber after 20 minutes, red and "Late" after 30), a green
 * tick once the customer was reached, and the plain waiting time for messages and sent prices. Always an icon and words, never colour alone.
 */
export function StatePill({ t, tab, minutes, contacted }: { t: InboxLabels; tab: InboxTab; minutes: number; contacted: InboxRequest["contactedAt"] }) {
  const time = duration(minutes, t.common.time);
  const state = timerState(minutes);
  const [look, Icon, text] =
    contacted && tab === "followup"
      ? ([looks.green, CircleCheck, t.office.inbox.contacted] as const)
      : tab === "price" || tab === "hajj"
        ? state === "late"
          ? ([looks.red, TriangleAlert, `${time} · ${t.timer.late}`] as const)
          : state === "soon"
            ? ([looks.amber, Hourglass, `${time} · ${t.timer.soon}`] as const)
            : ([looks.plain, Clock, time] as const)
        : ([looks.plain, Clock, fmt(t.inbox.waiting, { t: time })] as const);
  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold ring-1 ring-inset ${look}`}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {text}
    </span>
  );
}
