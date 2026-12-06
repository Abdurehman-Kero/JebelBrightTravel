import { defaultStaffAreas, staffAreas, type StaffAccess } from "@jebel/shared";
import { describe, expect, it } from "vitest";
import { bottomBarKeys, menuFor, navFor, navGroups } from "./nav";

const ceo: StaffAccess = { role: "admin", areas: [] };
const staff = (...areas: StaffAccess["areas"][number][]): StaffAccess => ({ role: "staff", areas });
const keys = (person: StaffAccess) => navFor(person).flatMap((group) => group.items.map((item) => item.key));

describe("the navigation follows what each person may open", () => {
  it("shows the CEO every screen, whatever areas are stored for them", () => {
    expect(keys(ceo)).toEqual(navGroups.flatMap((group) => group.items.map((item) => item.key)));
    expect(keys(ceo)).toContain("settings");
  });

  it("shows a new member of staff the daily work, the default areas and the website content, and no management screen", () => {
    expect(keys(staff(...defaultStaffAreas))).toEqual(["today", "inbox", "chat", "bookings", "customers", "umrahHajj", "website"]);
    expect(navFor(staff(...defaultStaffAreas)).map((group) => group.group)).toEqual(["work"]); // no empty management group
  });

  it("adds exactly the screens the CEO switched on, and never the settings", () => {
    expect(keys(staff("payments"))).toEqual(["today", "inbox", "chat", "bookings", "payments"]);
    expect(keys(staff("customers", "website", "reports"))).toEqual(["today", "inbox", "chat", "bookings", "customers", "website", "reports"]);
    expect(keys(staff(...staffAreas))).not.toContain("settings");
    expect(navFor(staff("payments")).map((group) => group.group)).toEqual(["work", "admin"]);
  });

  it("keeps Today, Inbox, Chat and Bookings for everyone, even with every area switched off", () => {
    expect(keys(staff())).toEqual(["today", "inbox", "chat", "bookings"]);
  });

  it("belongs every choosable area to a screen, and the management group to nothing else", () => {
    const areas = navGroups.flatMap((group) => group.items).map((item) => item.area ?? item.key);
    for (const area of staffAreas) expect(areas, area).toContain(area);
    expect(areas).toContain("settings");
  });

  it("gives phones a way to every screen: the bottom bar plus the Menu page, for each kind of person", () => {
    for (const person of [ceo, staff(), staff(...defaultStaffAreas), staff("payments", "reports")]) {
      const onPhone = [...bottomBarKeys, ...menuFor(person).flatMap((group) => group.items.map((item) => item.key))];
      expect(onPhone.sort(), JSON.stringify(person)).toEqual(keys(person).sort());
    }
    // The ones in "Work" that are not in the bottom bar must be on the Menu page.
    expect(menuFor(staff(...defaultStaffAreas)).flatMap((group) => group.items.map((item) => item.key))).toEqual(["customers", "umrahHajj", "website"]);
  });
});
