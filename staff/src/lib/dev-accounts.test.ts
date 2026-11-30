import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEV_PASSWORD, devAccounts } from "./dev-accounts";

// The dropdown on the sign-in page (development only) must list exactly the accounts the seed script creates, with the
// password it sets, and must say what kind of account each one is.
const root = join(import.meta.dirname, "..", "..", "..");
const seed = readFileSync(join(root, "backend", "prisma", "seed", "sample-data.ts"), "utf8");
const sample = [...seed.matchAll(/email: '([^']+)', role: '([a-z]+)'/g)].map((match) => ({ email: match[1]!, role: match[2]! }));

describe("the development test accounts", () => {
  it("are exactly the sample staff of the seed script", () => {
    expect(sample.length).toBeGreaterThan(3);
    expect(sample.filter((entry) => entry.role === "admin")).toHaveLength(1); // one CEO account, the rest are staff
    expect(devAccounts.map((account) => account.email).sort()).toEqual(sample.map((entry) => entry.email).sort());
  });

  it("use the seed's password", () => {
    expect(readFileSync(join(root, "backend", "prisma", "seed", "sample.ts"), "utf8")).toContain(`DEVELOPMENT_STAFF_PASSWORD = '${DEV_PASSWORD}'`);
  });

  it("say what kind of account each is: the CEO for the admin, Staff for the rest, and Payments for the staff member given that area", () => {
    const withPayments = [...seed.matchAll(/email: '([^']+)'[^}\n]*areas: \[[^\]]*'payments'/g)].map((match) => match[1]!);
    expect(withPayments.length).toBeGreaterThan(0);
    for (const { email, role } of sample) {
      const label = devAccounts.find((account) => account.email === email)?.role ?? "";
      expect(label.startsWith(role === "admin" ? "CEO" : "Staff"), email).toBe(true);
      expect(label.includes("Payments"), email).toBe(withPayments.includes(email));
    }
  });
});
