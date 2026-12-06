import { ChartNoAxesColumn, Globe, LayoutGrid, Mail, MessagesSquare, NotepadText, Settings, Users, WalletCards, type LucideIcon } from "lucide-react";
import { canAccess, type StaffAccess } from "@jebel/shared";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { KaabaIcon } from "@/components/ui/icons";

export type NavKey = Exclude<keyof Dictionary["nav"], "main" | "quick" | "more" | "menu" | "groups">;

/** `area` is the access area the item belongs to (`staffAreas` and `adminOnlyAreas` in packages/shared) when its name differs from `key`. */
export type NavItemConfig = { key: NavKey; href: string; Icon: LucideIcon | typeof KaabaIcon; area?: string };
type NavGroup = { group: keyof Dictionary["nav"]["groups"]; items: NavItemConfig[] };

/**
 * The sidebar: the daily work for everyone, then the management screens. Which of them a person sees depends on what the
 * admin switched on for them (`navFor`): admins see all, staff see the daily work plus the areas they were given, so a
 * member of staff often sees only the first group. Visas and tickets are not separate screens: they are views of the
 * bookings (`/bookings?view=visa`), so there are fewer places to learn.
 */
export const navGroups: NavGroup[] = [
  {
    group: "work",
    items: [
      { key: "today", href: "/", Icon: LayoutGrid },
      { key: "inbox", href: "/inbox", Icon: Mail },
      { key: "chat", href: "/chat", Icon: MessagesSquare },
      { key: "bookings", href: "/bookings", Icon: NotepadText },
      { key: "customers", href: "/customers", Icon: Users },
      { key: "umrahHajj", href: "/umrah-hajj", Icon: KaabaIcon, area: "umrah_hajj" },
      { key: "website", href: "/website", Icon: Globe },
    ],
  },
  {
    group: "admin",
    items: [
      { key: "payments", href: "/payments", Icon: WalletCards },
      { key: "reports", href: "/reports", Icon: ChartNoAxesColumn },
      { key: "settings", href: "/settings", Icon: Settings },
    ],
  },
];

const areaOf = (item: NavItemConfig) => item.area ?? item.key;

/** The navigation this person may see: items they cannot open are removed, and a group left empty disappears. */
export const navFor = (person: StaffAccess): NavGroup[] =>
  navGroups.map((group) => ({ ...group, items: group.items.filter((item) => canAccess(person, areaOf(item))) })).filter((group) => group.items.length > 0);

/** The places the phone's bottom bar already has; the Menu page lists everything else (`menuFor`). */
export const bottomBarKeys: readonly NavKey[] = ["today", "inbox", "chat", "bookings"];

/** What the phone's Menu page lists for this person: all their screens that the bottom bar does not have. */
export const menuFor = (person: StaffAccess): NavGroup[] =>
  navFor(person)
    .map((group) => ({ ...group, items: group.items.filter((item) => !bottomBarKeys.includes(item.key)) }))
    .filter((group) => group.items.length > 0);
