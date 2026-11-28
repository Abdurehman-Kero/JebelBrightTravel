import { CircleAlert, CircleCheck, CircleDot, CircleX, Clock, FileText, Hourglass, Inbox, Minus, BadgeCheck, Send, Stamp, ThumbsUp, Ticket, TriangleAlert, Wallet, type LucideIcon } from "lucide-react";
import { timerState } from "@/data/core";
import type { PaymentState, StageId } from "@/data/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { duration } from "@/i18n/time";
import { Chip, type Tone } from "./Chip";

export const stageStyle: Record<StageId, { tone: Tone; Icon: LucideIcon }> = {
  request: { tone: "warning", Icon: Inbox },
  priced: { tone: "info", Icon: Send },
  accepted: { tone: "info", Icon: ThumbsUp },
  deposit: { tone: "success", Icon: Wallet },
  documents: { tone: "info", Icon: FileText },
  visa: { tone: "info", Icon: Stamp },
  tickets: { tone: "info", Icon: Ticket },
  ready: { tone: "success", Icon: CircleCheck },
  lost: { tone: "neutral", Icon: CircleX },
};

const paymentStyle: Record<PaymentState, { tone: Tone; Icon: LucideIcon }> = {
  none: { tone: "neutral", Icon: Minus },
  unpaid: { tone: "warning", Icon: CircleAlert },
  partly: { tone: "warning", Icon: CircleDot },
  paid: { tone: "success", Icon: BadgeCheck },
};

export function StageChip({ stage, label }: { stage: StageId; label: string }) {
  const { tone, Icon } = stageStyle[stage];
  return (
    <Chip tone={tone} Icon={Icon}>
      {label}
    </Chip>
  );
}

export function PaymentChip({ state, label }: { state: PaymentState; label: string }) {
  const { tone, Icon } = paymentStyle[state];
  return (
    <Chip tone={tone} Icon={Icon}>
      {label}
    </Chip>
  );
}

/** How long a request has been waiting: neutral, then amber ("Almost late") after 20 minutes, red ("Late") after 30. */
export function TimerChip({ minutes, timer, time }: { minutes: number; timer: Dictionary["timer"]; time: Dictionary["common"]["time"] }) {
  const state = timerState(minutes);
  const text = duration(minutes, time);
  if (state === "late")
    return (
      <Chip tone="danger" Icon={TriangleAlert}>
        {text} · {timer.late}
      </Chip>
    );
  if (state === "soon")
    return (
      <Chip tone="warning" Icon={Hourglass}>
        {text} · {timer.soon}
      </Chip>
    );
  return (
    <Chip tone="neutral" Icon={Clock}>
      {text}
    </Chip>
  );
}
