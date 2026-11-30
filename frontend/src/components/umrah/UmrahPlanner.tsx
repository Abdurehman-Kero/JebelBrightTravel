"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, Minus, Phone, Plus, Users } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { btn, flipRtl } from "@/components/ui/styles";

export type DepartureView = {
  id: string;
  level: string;
  date: string;
  hijri: string;
  ethiopian: string | null;
  /** Empty when staff have not written them. */
  days: string;
  hotel: string;
  seatsLeft: number;
  seats: string;
};

type Props = {
  t: Dictionary["umrah"]["plan"];
  departures: DepartureView[];
  /** Request page address; the choice is appended as ?service=umrah&details=… */
  requestHref: string;
  tel: string;
  telLabel: string;
};

type RoomKey = keyof Props["t"]["rooms"];
const MAX_EACH = 9;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line sm:p-7">
      <legend className="sr-only">{title}</legend>
      <h3 aria-hidden="true" className="flex items-center gap-3 text-lg font-bold text-navy">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy text-sm text-white">{n}</span>
        {title}
      </h3>
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}

function Stepper({ label, help, value, min, max, onChange, t }: { label: string; help: string; value: number; min: number; max: number; onChange: (v: number) => void; t: Props["t"] }) {
  const round = "grid size-11 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-sky enabled:active:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="font-semibold text-navy">{label}</p>
        <p className="text-sm text-ink-muted">{help}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`${t.remove}: ${label}`} className={round}>
          <Minus className="size-4.5" aria-hidden="true" />
        </button>
        <output aria-label={label} className="w-6 text-center text-lg font-bold text-navy" dir="ltr">
          {value}
        </output>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`${t.add}: ${label}`} className={round}>
          <Plus className="size-4.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * "Plan your trip": three quick choices (departure, room, travelers) and a live summary that opens the request page
 * with the choice written out. Defaults make the first tap valid; full departures cannot be chosen and the
 * steppers stop at the seats left. No prices anywhere (decision D1): the button is "Get the price".
 */
export function UmrahPlanner({ t, departures, requestHref, tel, telLabel }: Props) {
  const firstOpen = departures.find((d) => d.seatsLeft > 0) ?? departures[0];
  const [depId, setDepId] = useState(firstOpen?.id);
  const [room, setRoom] = useState<RoomKey>("quad");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  const dep = departures.find((d) => d.id === depId) ?? firstOpen;
  if (!dep) return null;
  const seats = Math.min(MAX_EACH * 2, dep.seatsLeft);

  const choose = (d: DepartureView) => {
    setDepId(d.id);
    // Keep the group within the seats of the new departure: children first, then adults.
    let a = adults;
    let c = children;
    while (a + c > d.seatsLeft && c > 0) c -= 1;
    while (a + c > d.seatsLeft && a > 1) a -= 1;
    setAdults(a);
    setChildren(c);
    setInfants(Math.min(infants, a));
  };
  const changeAdults = (v: number) => {
    setAdults(v);
    setInfants(Math.min(infants, v));
  };

  const travelers = `${t.adults}: ${adults} · ${t.children}: ${children} · ${t.infants}: ${infants}`;
  const details = [dep.level, dep.date, dep.days, t.rooms[room].title, travelers].filter(Boolean).join(" · ");
  const href = `${requestHref}?service=umrah&details=${encodeURIComponent(details)}`;

  const row = (title: string, value: string) => (
    <div className="py-3">
      <dt className="text-sm text-ink-muted">{title}</dt>
      <dd className="mt-0.5 font-semibold text-navy">{value}</dd>
    </div>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
      <div className="grid gap-6">
        <Step n={1} title={t.step1}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {departures.map((d) => {
              const full = d.seatsLeft === 0;
              return (
                <li key={d.id}>
                  <label
                    className={`group/dep relative flex h-full flex-col gap-2 rounded-2xl border p-4 transition-colors has-[:checked]:border-navy has-[:checked]:bg-sky-50 has-[:checked]:ring-1 has-[:checked]:ring-navy has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-700 ${full ? "cursor-not-allowed border-line bg-surface opacity-70" : "cursor-pointer border-line bg-white hover:border-sky"}`}
                  >
                    <input type="radio" name="departure" value={d.id} checked={d.id === dep.id} disabled={full} onChange={() => choose(d)} className="sr-only" />
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-bold text-navy">{d.level}</span>
                      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-line bg-white text-white transition-colors group-has-[:checked]/dep:border-navy group-has-[:checked]/dep:bg-navy">
                        <Check className="size-3.5" />
                      </span>
                    </span>
                    <span className="flex items-start gap-2 text-navy">
                      <CalendarDays className="mt-0.5 size-4.5 shrink-0 text-sky-700" aria-hidden="true" />
                      <span>
                        <span className="block font-semibold">{d.date}</span>
                        <span className="block text-sm text-ink-muted">{[d.hijri, d.ethiopian].filter(Boolean).join(" · ")}</span>
                      </span>
                    </span>
                    {(d.days || d.hotel) && <span className="text-sm text-ink-muted">{[d.days, d.hotel].filter(Boolean).join(" · ")}</span>}
                    <span className={`mt-auto inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${full ? "bg-white text-ink-muted" : d.seatsLeft < 5 ? "bg-warning-50 text-warning" : "bg-success-50 text-success"}`}>
                      <Users className="size-4" aria-hidden="true" />
                      {full ? t.fullHelp : d.seats}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Step>

        <Step n={2} title={t.step2}>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(t.rooms) as RoomKey[]).map((key) => (
              <label
                key={key}
                className="flex min-h-16 cursor-pointer flex-col justify-center rounded-2xl border border-line bg-white px-4 py-3 transition-colors hover:border-sky has-[:checked]:border-navy has-[:checked]:bg-sky-50 has-[:checked]:ring-1 has-[:checked]:ring-navy has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-700"
              >
                <input type="radio" name="room" value={key} checked={room === key} onChange={() => setRoom(key)} className="sr-only" />
                <span className="font-bold text-navy">{t.rooms[key].title}</span>
                <span className="text-sm text-ink-muted">{t.rooms[key].text}</span>
              </label>
            ))}
          </div>
        </Step>

        <Step n={3} title={t.step3}>
          <div className="divide-y divide-line">
            <Stepper label={t.adults} help={t.adultsHelp} value={adults} min={1} max={Math.min(MAX_EACH, seats - children)} onChange={changeAdults} t={t} />
            <Stepper label={t.children} help={t.childrenHelp} value={children} min={0} max={Math.min(MAX_EACH, seats - adults)} onChange={setChildren} t={t} />
            <Stepper label={t.infants} help={t.infantsHelp} value={infants} min={0} max={Math.min(MAX_EACH, adults)} onChange={setInfants} t={t} />
          </div>
          <p className="mt-3 text-sm text-ink-muted">{fmt(t.seatsLimit, { n: dep.seatsLeft })}</p>
        </Step>
      </div>

      <aside aria-labelledby="umrah-summary" className="rounded-3xl bg-navy p-6 text-white shadow-pop sm:p-7 lg:sticky lg:top-24">
        <h3 id="umrah-summary" className="text-xl font-bold">
          {t.summary.title}
        </h3>
        <dl aria-live="polite" className="mt-3 divide-y divide-white/15 [&_dt]:text-on-navy [&_dd]:text-white">
          {row(t.summary.departure, `${dep.level} · ${dep.date}`)}
          {row(t.summary.room, t.rooms[room].title)}
          {row(t.summary.travelers, travelers)}
        </dl>
        <Link href={href} className={`${btn("accent", "lg")} mt-5 w-full rounded-full`}>
          {t.summary.cta}
          <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
        </Link>
        <p className="mt-3 text-sm text-on-navy">{t.summary.noPayment}</p>
        <a href={`tel:${tel}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-white hover:text-sky">
          <Phone className="size-4 text-sky" aria-hidden="true" />
          {t.summary.call}
          <span dir="ltr">{telLabel}</span>
        </a>
      </aside>
    </div>
  );
}
