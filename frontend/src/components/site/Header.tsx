import Image from "next/image";
import Link from "next/link";
import { Menu, Phone, Search, X } from "lucide-react";
import logo from "@/assets/brand/logo.png";
import logoReverse from "@/assets/brand/logo-reverse.png";
import { agency } from "@/content/agency";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact } from "@/lib/contact";
import { btn } from "@/components/ui/styles";
import { mainNav } from "./nav";
import { HeaderShell } from "./HeaderShell";
import { InstallMenuItem } from "./InstallMenuItem";
import { NavLink } from "./NavLink";

// Server component (its two small client parts only read the current address: HeaderShell and NavLink).
// The phone menu is a <details> element.
// The header keeps its full height in the page flow (so nothing jumps) while the visible bar is fixed to the top.
// Scrolling changes it through CSS scroll-linked animations (see .site-header-* in globals.css): the bar shrinks,
// and on the home page it starts see-through over the hero (white text, white logo) and turns white. No scroll
// listener. Colours come from the bar's own `color`, so links, the menu button and the border follow it.
export async function Header({ t, locale }: { t: Dictionary; locale: Locale }) {
  const { mainPhone } = await getContact();
  const href = (path: string) => `/${locale}/${path}`;
  const logoSize = "h-10 w-auto sm:h-12 lg:h-[4.6rem] [grid-area:1/1]";
  return (
    <HeaderShell locale={locale}>
      <div className="site-header-bar fixed inset-x-0 top-0 border-b border-line bg-white text-navy">
        <div className="page-container flex h-full items-center gap-3">
          <Link href={`/${locale}`} className="site-header-logo grid shrink-0 rounded-lg" aria-label={agency.name}>
            {/* The owner's original logo artwork (exact pixels), served in the right size and format by next/image.
                The white-text version is shown only while the bar is see-through over the hero (CSS decides). */}
            <Image src={logo} alt={agency.name} loading="eager" sizes="(min-width: 1024px) 130px, 105px" className={`logo-default ${logoSize}`} />
            <Image src={logoReverse} alt="" aria-hidden="true" loading="eager" sizes="(min-width: 1024px) 130px, 105px" className={`logo-hero ${logoSize}`} />
          </Link>

          <nav aria-label={t.common.menu} className="ms-auto hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {mainNav.map((item) => (
                <li key={item.key}>
                  <NavLink
                    href={href(item.path)}
                    className="relative whitespace-nowrap rounded-lg px-2 py-2 text-[0.95rem] font-medium hover:bg-current/10 2xl:px-3"
                    activeClassName="after:absolute after:inset-x-2 2xl:after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-sky"
                  >
                    {t.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Phones: just a round phone button (it takes no room); from sm the full "Call us 24/7". Both follow the see-through-to-solid change of the bar. */}
          <a
            href={`tel:${mainPhone.tel}`}
            aria-label={t.common.callUs}
            className="site-header-cta ms-auto grid size-9 place-items-center rounded-full border border-transparent bg-navy text-white sm:hidden"
          >
            <Phone className="size-4" aria-hidden="true" />
          </a>
          <a href={`tel:${mainPhone.tel}`} className={`site-header-cta ${btn("primary", "sm")} ms-auto whitespace-nowrap border border-transparent max-sm:hidden xl:ms-3`}>
            <Phone className="size-4" aria-hidden="true" />
            {t.common.callUs}
          </a>

          <details data-popover className="group sm:ms-0 xl:hidden">
            <summary aria-label={t.common.menu} className="grid size-9 place-items-center rounded-lg border border-current/25 hover:bg-current/10 sm:size-11 sm:rounded-xl">
              <Menu className="size-5 group-open:hidden" aria-hidden="true" />
              <X className="hidden size-5 group-open:block" aria-hidden="true" />
            </summary>
            <div className="absolute inset-x-0 top-full max-h-[50dvh] overflow-y-auto border-b border-line bg-white text-navy shadow-pop">
              <nav aria-label={t.common.menu} className="page-container py-2 sm:py-3">
                <ul className="grid grid-cols-2 gap-1">
                  {mainNav.map((item) => (
                    <li key={item.key}>
                      <NavLink
                        href={href(item.path)}
                        className="flex min-h-10 items-center rounded-lg px-3 text-[0.9rem] font-semibold hover:bg-surface sm:min-h-12 sm:rounded-xl sm:text-lg"
                        activeClassName="bg-sky-50 text-sky-700 ring-1 ring-sky-100"
                      >
                        {t.nav[item.key]}
                      </NavLink>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 grid grid-cols-1 gap-2 border-t border-line pt-2 sm:mt-3 sm:grid-cols-2 sm:pt-3">
                  <Link href={href("track")} className={btn("outline", "sm")}>
                    <Search className="size-4" aria-hidden="true" />
                    {t.common.trackBooking}
                  </Link>
                  {/* Always reachable here, even after the floating pill was closed or where the browser offered no install prompt. */}
                  <InstallMenuItem label={t.common.installApp} tipIos={t.common.installTip} tipOther={t.common.installOther} />
                  <a href={`tel:${mainPhone.tel}`} className={`${btn("primary", "sm")} hidden sm:inline-flex`}>
                    <Phone className="size-4" aria-hidden="true" />
                    {t.common.callUs}
                  </a>
                </div>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </HeaderShell>
  );
}
