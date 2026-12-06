import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Birr } from "./Birr";
import { DepartureOps } from "./DepartureOpsForm";
import type { DepartureDetail, OfficeLabels } from "./types";

/** A part that is only needed now and then: closed until asked for. */
function Fold({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <details className="group rounded-[1.25rem] bg-white shadow-card ring-1 ring-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-night">{title}</span>
          {note && <span dir="auto" className="block break-words text-sm text-night-soft">{note}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 text-night-soft group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-line p-4 sm:p-5">{children}</div>
    </details>
  );
}

function Prices({ departure, labels, locale }: { departure: DepartureDetail; labels: OfficeLabels; locale: Locale }) {
  const o = labels.office;
  if (departure.prices.length === 0) return <p className="text-sm text-night-soft">{o.departures.noPrices}</p>;
  const rows = [
    { key: "adult", pick: (price: DepartureDetail["prices"][number]) => price.adultSantim },
    { key: "child", pick: (price: DepartureDetail["prices"][number]) => price.childSantim },
    { key: "infant", pick: (price: DepartureDetail["prices"][number]) => price.infantSantim },
  ] as const;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[0.8rem] sm:text-sm">
        <thead>
          <tr>
            <th className="py-2 pe-2" />
            {departure.prices.map((price) => (
              <th key={price.roomType ?? "any"} className="px-1 py-2 text-start text-xs font-semibold text-night sm:px-2">
                {price.roomType ? o.rooms[price.roomType] : "-"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row" className="py-2 pe-2 text-start font-medium text-night-soft">{o.kinds[row.key]}</th>
              {departure.prices.map((price) => (
                <td key={price.roomType ?? "any"} className="px-1 py-2 font-semibold text-night sm:px-2">
                  <Birr santim={row.pick(price)} locale={locale} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The group leader with the flights, and the price list: folded away under the travelers. */
export function DepartureExtras({ departure, labels, locale }: { departure: DepartureDetail; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  return (
    <div className="grid grid-cols-1 gap-3">
      <Fold title={d.ops} note={departure.groupLeaderName ?? d.noLeader}>
        <DepartureOps labels={labels} departure={departure} />
      </Fold>
      <Fold title={d.prices}>
        <Prices departure={departure} labels={labels} locale={locale} />
      </Fold>
    </div>
  );
}
