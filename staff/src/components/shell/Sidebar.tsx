import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo-reverse.png";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import { ChatBadge } from "@/components/chat/ChatBadge";
import { AccountMenu } from "./AccountMenu";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavItem } from "./NavItem";
import { navFor } from "./nav";

/**
 * The navigation for wide screens: deep navy, with the owner's reverse logo, the screens this person may open (the management ones under their
 * heading), the language pill, the signed-in person (with their menu) and "Log out". On phones the bottom bar and the Menu page replace it.
 * Short windows get tighter rows, so everything stays reachable.
 */
export function Sidebar({ t, locale, me, inboxCount, chatUnread }: { t: Dictionary; locale: Locale; me: { name: string; initials: string; role: StaffRole; areas: StaffArea[] }; inboxCount: number; chatUnread: number }) {
  const item =
    "relative flex min-h-[3.15rem] items-center gap-4 rounded-xl px-4 text-[0.95rem] font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white [@media(max-height:56rem)]:min-h-11 [@media(max-height:46rem)]:min-h-10";
  // The page you are on: a royal blue block, with a white mark on the outer edge of the sidebar.
  const active = "bg-royal-fill font-semibold !text-white hover:!bg-royal-fill before:absolute before:inset-y-1.5 before:-start-3 before:w-1.5 before:rounded-e-full before:bg-white";

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-0 flex h-dvh flex-col bg-night">
        <div className="px-6 pb-4 pt-6 [@media(max-height:56rem)]:pb-1 [@media(max-height:56rem)]:pt-4">
          <Link href="/" aria-label={t.common.portal} className="mx-auto block w-fit rounded-lg">
            <Image src={logo} alt="" priority sizes="160px" className="h-[5.5rem] w-auto [@media(max-height:56rem)]:h-16" />
          </Link>
        </div>

        {/* The list scrolls when the window is short: a slim scrollbar in the sidebar's own colours, not the browser's bright one with arrow buttons (Chrome, Edge, Safari; Firefox's own scrollbar is already slim). */}
        <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto overscroll-contain px-3 py-1 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/25 [&::-webkit-scrollbar-thumb:hover]:bg-white/40 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
          {navFor(me).map(({ group, items }) => (
            <div key={group}>
              {group !== "work" && <p className="caps px-4 pb-1 pt-3 text-[0.72rem] font-semibold text-on-navy/60">{t.nav.groups[group]}</p>}
              <ul className="grid grid-cols-1 gap-0.5">
                {items.map(({ key, href, Icon }) => (
                  <li key={key}>
                    <NavItem href={href} className={item} activeClassName={active}>
                      <Icon className="size-6 shrink-0" aria-hidden="true" />
                      {t.nav[key]}
                      {key === "inbox" && inboxCount > 0 && (
                        <span className="ms-auto grid h-6 min-w-7 place-items-center rounded-full bg-royal-badge px-2 text-xs font-bold text-white" dir="ltr">
                          {inboxCount}
                        </span>
                      )}
                      {key === "chat" && <ChatBadge initial={chatUnread} label={t.chat.unreadCount} className="ms-auto grid h-6 min-w-7 place-items-center rounded-full bg-royal-badge px-2 text-xs font-bold text-white" />}
                    </NavItem>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mx-3 border-t border-white/10 py-3 [@media(max-height:56rem)]:py-2">
          <LanguageSwitch locale={locale} label={t.common.language} chooseLabel={t.common.chooseLanguage} variant="pill" />
        </div>
        <div className="mx-3 border-t border-white/10 py-2">
          <AccountMenu t={t} me={me} />
        </div>
        <div className="mx-3 border-t border-white/10 py-2 [@media(max-height:56rem)]:py-1">
          <SignOutButton label={t.auth.signOut} busyLabel={t.auth.signingOut} variant="dark" />
        </div>
      </div>
    </aside>
  );
}
