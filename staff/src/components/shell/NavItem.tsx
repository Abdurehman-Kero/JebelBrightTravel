"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * A navigation link that knows whether it points at the page you are on (or a page inside it): then it gets
 * aria-current="page", for screen readers, and `activeClassName`, for the visible marker. The only client code in
 * the navigation; it just reads the current path. The home link ("/") matches only the home page.
 */
export function NavItem({ href, className, activeClassName, children }: { href: string; className: string; activeClassName: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`${className} ${active ? activeClassName : ""}`}>
      {children}
    </Link>
  );
}
