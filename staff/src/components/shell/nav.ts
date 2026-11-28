import { BarChart3, ClipboardList, Globe, Inbox, LayoutDashboard, Plane, Settings, Stamp, Users, Wallet, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { KaabaIcon } from "@/components/ui/icons";

export type NavKey = Exclude<keyof Dictionary["nav"], "main" | "quick" | "more" | "menu" | "groups">;

export type NavItemConfig = { key: NavKey; href: string; Icon: LucideIcon | typeof KaabaIcon };

/** The sidebar, in the order of docs/plan/04-staff-portal.md. */
export const navGroups: { group: keyof Dictionary["nav"]["groups"]; items: NavItemConfig[] }[] = [
  {
    group: "work",
    items: [
      { key: "today", href: "/", Icon: LayoutDashboard },
      { key: "inbox", href: "/inbox", Icon: Inbox },
      { key: "bookings", href: "/bookings", Icon: ClipboardList },
    ],
  },
  {
    group: "operations",
    items: [
      { key: "umrahHajj", href: "/umrah-hajj", Icon: KaabaIcon },
      { key: "visas", href: "/visas", Icon: Stamp },
      { key: "tickets", href: "/tickets", Icon: Plane },
      { key: "customers", href: "/customers", Icon: Users },
      { key: "payments", href: "/payments", Icon: Wallet },
    ],
  },
  {
    group: "admin",
    items: [
      { key: "website", href: "/website", Icon: Globe },
      { key: "reports", href: "/reports", Icon: BarChart3 },
      { key: "settings", href: "/settings", Icon: Settings },
    ],
  },
];

/** Screens that are not in the preview yet: one placeholder page explains each (see app/(portal)/[module]). */
export const moduleSlugs = {
  "umrah-hajj": "umrahHajj",
  visas: "visas",
  tickets: "tickets",
  customers: "customers",
  payments: "payments",
  website: "website",
  reports: "reports",
  settings: "settings",
  "new-booking": "newBooking",
} as const;

export type ModuleSlug = keyof typeof moduleSlugs;
export const isModuleSlug = (value: string): value is ModuleSlug => value in moduleSlugs;
