import type { Dictionary } from "@/i18n/dictionaries/en";
import type { StaffArea, StaffRole } from "@/lib/session-state";

/** The texts the staff-management screens need. They are client components, so only these parts of the dictionary are sent to the browser. */
export type StaffLabels = { staffAdmin: Dictionary["staffAdmin"]; roles: Dictionary["roles"]; auth: Pick<Dictionary["auth"], "errors"> };

/** One person of the staff list, as the API sends them (dates are ISO text). */
export type Person = {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  areas: StaffArea[];
  language: "en" | "om" | "am" | "ar";
  active: boolean;
  /** Has chosen a password. */
  hasPassword: boolean;
  /** A working invitation link exists. */
  invitePending: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

/** What happened to an invitation: the link is always there, the email may not have gone out. */
/** `link` only when the email could not be sent: the API never hands the admin the link of an email that went out. */
export type Delivery = { link?: string; expiresAt: string; emailed: boolean; emailProblem?: "not_configured" | "send_failed"; emailDetail?: string };

/** The areas an admin can switch on or off for a staff member, in the order of the screen. */
export const choosableAreas: StaffArea[] = ["customers", "umrah_hajj", "payments", "website", "reports"];

/** What a new staff member gets (`defaultStaffAreas` in packages/shared). */
export const defaultAreas: StaffArea[] = ["customers", "umrah_hajj", "website"];

/** The words of the access screens, in the interface language: names and hints of the areas (from `accessText` in packages/shared). */
export type AreaText = Record<"work" | StaffArea | "settings", { name: string; hint: string }>;
