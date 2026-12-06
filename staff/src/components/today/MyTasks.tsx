import Link from "next/link";
import { ArrowRight, Check, CircleAlert, CircleCheck, Clock, FileText, Hourglass, PhoneCall, type LucideIcon } from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import { Card } from "@/components/ui/primitives";
import { timerState } from "@/components/ui/timer";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { duration } from "@/i18n/time";
import { taskRows } from "./dashboard";

type Task = TodayData["tasks"][number];
type Pill = { text: string; Icon: LucideIcon; look: string };

const taskIcon: Record<Task["kind"], LucideIcon> = { price: PhoneCall, priceExpiring: Hourglass, docs: FileText };
const pills = { red: "bg-danger-50 text-danger", amber: "bg-warning-50 text-warning", blue: "bg-blue-100/70 text-royal", green: "bg-success-50 text-success" } as const;

/** The status of an open task, as a word with an icon: how long a request has waited, a price that ends today, or papers still missing. */
function openPill(t: Dictionary, task: Task): Pill {
  if (task.kind === "priceExpiring") return { text: t.today.tasks.dueToday, Icon: Clock, look: pills.red };
  if (task.kind === "docs") return { text: t.today.tasks.missing, Icon: CircleAlert, look: pills.amber };
  const minutes = task.waitingMinutes ?? 0;
  const state = timerState(minutes);
  const word = state === "late" ? ` · ${t.timer.late}` : state === "soon" ? ` · ${t.timer.soon}` : "";
  return { text: `${duration(minutes, t.common.time)}${word}`, Icon: Clock, look: state === "late" ? pills.red : state === "soon" ? pills.amber : pills.blue };
}

type RowProps = { reference: string; name: string; title: string; Icon: LucideIcon; iconLook: string; pill: Pill; action: string; primary: boolean };

function Row({ reference, name, title, Icon, iconLook, pill, action, primary }: RowProps) {
  const button = primary ? "bg-night-btn text-white hover:bg-royal @2xl:min-w-40" : "bg-surface text-night-btn ring-1 ring-line hover:bg-blue-100/60 @2xl:min-w-24";
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 py-2.5 @lg:grid-cols-[auto_minmax(0,1fr)_6.75rem_8.75rem] @lg:gap-x-3 @2xl:grid-cols-[auto_minmax(0,1fr)_8.5rem_10rem] @2xl:gap-x-4">
      <span className={`grid size-12 place-items-center rounded-2xl 2xl:size-14 ${iconLook}`}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-snug text-night 2xl:text-[1.05rem]">{title}</span>
        <span className="block truncate text-sm text-ink-muted">
          <bdi dir="ltr">{reference}</bdi>
          {" · "}
          <bdi dir="auto">{name}</bdi>
        </span>
      </span>
      {/* Narrow cards: the status and the button go under the text. */}
      <span className="col-start-2 flex flex-wrap items-center justify-between gap-1.5 @lg:contents">
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold @lg:justify-self-start ${pill.look}`}>
          <pill.Icon className="size-3.5 shrink-0" aria-hidden="true" />
          {pill.text}
        </span>
        <Link href={`/bookings/${reference}`} aria-label={`${action}: ${reference}`} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors @lg:justify-self-end @2xl:gap-2.5 @2xl:px-5 ${button}`}>
          {action}
          {primary && <ArrowRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />}
        </Link>
      </span>
    </li>
  );
}

/** "My tasks": what is assigned to the signed-in person, then what they already finished today. */
export function MyTasks({ t, tasks, completed = [] }: { t: Dictionary; tasks: TodayData["tasks"]; completed?: TodayData["completed"] }) {
  const { waiting, finished } = taskRows(tasks, completed);
  const w = t.today.tasks;
  return (
    <Card className="@container p-4 sm:px-6 sm:py-5">
      <div className="flex items-center gap-3.5 border-b border-line pb-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-night-btn text-white">
          <Check className="size-6" strokeWidth={3} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold leading-tight text-night sm:text-xl">{w.title}</h2>
          <p className="text-sm text-ink-muted">{w.help}</p>
        </div>
        <Link href="/bookings?view=mine" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-royal hover:underline sm:text-base">
          {w.viewAll}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
      {waiting.length + finished.length === 0 ? (
        <p className="flex items-center gap-3 pb-1 pt-5 font-semibold text-night">
          <CircleCheck className="size-6 shrink-0 text-success" aria-hidden="true" />
          {w.empty}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {waiting.map((task) => (
            <Row key={`${task.kind}-${task.reference}`} reference={task.reference} name={task.name} title={w.kinds[task.kind]} Icon={taskIcon[task.kind]} iconLook="bg-blue-100/70 text-royal" pill={openPill(t, task)} action={w.takeAction} primary />
          ))}
          {finished.map((task) => (
            <Row key={`done-${task.kind}-${task.reference}`} reference={task.reference} name={task.name} title={w.done[task.kind]} Icon={CircleCheck} iconLook="bg-emerald-100/70 text-emerald-700" pill={{ text: w.completed, Icon: CircleCheck, look: pills.green }} action={w.view} primary={false} />
          ))}
        </ul>
      )}
    </Card>
  );
}
