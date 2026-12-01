import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo-reverse.png";
import { Avatar } from "@/components/ui/primitives";
import { KeyRound } from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { InstallButton } from "./InstallButton";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavItem } from "./NavItem";
import { navFor } from "./nav";

/**
 * The navigation for wide screens: navy, with the owner's reverse logo, the groups of the plan (only what this person may open), the language
 * pill and the signed-in person at the bottom. On phones the bottom bar and the Menu page replace it.
 */
export function Sidebar({ t, locale, me, inboxCount }: { t: Dictionary; locale: Locale; me: { name: string; initials: string; role: StaffRole; areas: StaffArea[] }; inboxCount: number }) {
  const item =
    "relative flex min-h-10 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-on-navy transition-colors hover:bg-white/5 hover:text-white";
  const active = "bg-white/10 text-white before:absolute before:inset-y-2.5 before:start-0 before:w-1 before:rounded-full before:bg-sky [&>svg]:text-sky";

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-0 flex h-dvh flex-col bg-navy-950">
        <div className="px-6 pb-2 pt-5">
          <Link href="/" aria-label={t.common.portal} className="block w-fit rounded-lg">
            <Image src={logo} alt="" priority className="h-12 w-auto" />
          </Link>
          <p className="caps mt-2 text-[0.7rem] font-semibold text-sky">{t.meta.title}</p>
        </div>

        {/* The list scrolls when the window is short: a slim scrollbar in the sidebar's own colours, not the browser's bright one with arrow buttons (Chrome, Edge, Safari; Firefox's own scrollbar is already slim). */}
        <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto overscroll-contain px-3 pb-1 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/25 [&::-webkit-scrollbar-thumb:hover]:bg-white/40 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
          {navFor(me).map(({ group, items }) => (
            <div key={group}>
              <p className="caps px-3 pb-1 pt-3.5 text-[0.7rem] font-semibold text-on-navy/60">{t.nav.groups[group]}</p>
              <ul className="grid grid-cols-1 gap-0.5">
                {items.map(({ key, href, Icon }) => (
                  <li key={key}>
                    <NavItem href={href} className={item} activeClassName={active}>
                      <Icon className="size-5 shrink-0" aria-hidden="true" />
                      {t.nav[key]}
                      {key === "inbox" && inboxCount > 0 && (
                        <span className="ms-auto rounded-full bg-sky px-2 py-0.5 text-xs font-bold text-navy" dir="ltr">
                          {inboxCount}
                        </span>
                      )}
                    </NavItem>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <LanguageSwitch locale={locale} label={t.common.language} chooseLabel={t.common.chooseLanguage} variant="pill" />
          <div className="mt-3 flex items-center gap-3">
            <Avatar initials={me.initials} onDark />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{me.name}</p>
              <p className="text-xs text-on-navy">{t.roles[me.role]}</p>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-0.5">
            <InstallButton label={t.common.installApp} tipIos={t.common.installTip} tipOther={t.common.installOther} variant="dark" />
            <Link href="/password/change" className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-on-navy transition-colors hover:bg-white/5 hover:text-white">
              <KeyRound className="size-5 shrink-0" aria-hidden="true" />
              {t.auth.password.link}
            </Link>
            <SignOutButton label={t.auth.signOut} busyLabel={t.auth.signingOut} variant="dark" />
          </div>
        </div>
      </div>
    </aside>
  );
}
