"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Hides (without removing, so a closed pill stays closed) what only leads to the request form while the address is the
 * request's: on that page the form is already there, and a pop-up opened over it would have no page to go back to.
 */
export function HideOnRequestPage({ children }: { children: ReactNode }) {
  return <div className={usePathname().endsWith("/request") ? "hidden" : "contents"}>{children}</div>;
}
