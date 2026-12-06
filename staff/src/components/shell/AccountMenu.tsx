import Link from "next/link";
import { ChevronRight, KeyRound } from "lucide-react";
import { Avatar } from "@/components/ui/primitives";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { StaffRole } from "@/lib/session-state";
import { InstallButton } from "./InstallButton";

/** The signed-in person at the bottom of the sidebar. The row opens a small menu above it: change the password, install the app. */
export function AccountMenu({ t, me }: { t: Dictionary; me: { name: string; initials: string; role: StaffRole } }) {
  return (
    <details data-popover className="group relative">
      <summary aria-label={`${t.common.account}: ${me.name}`} className="flex min-h-12 items-center gap-2.5 rounded-xl px-1 py-1.5 hover:bg-white/5">
        <Avatar initials={me.initials} onDark />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.8rem] font-semibold leading-tight text-white">{me.name}</span>
          <span className="block text-xs text-on-navy">{t.roles[me.role]}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-white transition-transform group-open:-rotate-90 rtl:-scale-x-100" aria-hidden="true" />
      </summary>
      <div className="absolute inset-x-0 bottom-full z-40 mb-2 grid grid-cols-1 gap-1 rounded-2xl bg-white p-2 text-navy shadow-pop">
        <Link href="/password/change" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium hover:bg-surface">
          <KeyRound className="size-5 shrink-0 text-royal" aria-hidden="true" />
          {t.auth.password.link}
        </Link>
        <InstallButton label={t.common.installApp} tipIos={t.common.installTip} tipOther={t.common.installOther} variant="light" />
      </div>
    </details>
  );
}
