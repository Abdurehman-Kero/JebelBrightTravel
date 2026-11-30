import { Clock, Hourglass, TriangleAlert } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { duration } from "@/i18n/time";
import { Chip } from "./Chip";
import { timerState } from "./timer";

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
