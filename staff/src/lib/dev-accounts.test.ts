import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEV_PASSWORD, devAccounts } from "./dev-accounts";

// The dropdown on the sign-in page (development only) must list exactly the accounts the seed script creates, with the
// password it sets, and must say what kind of account each one is.
const root = join(import.meta.dirname, "..", "..", "..");
const seed = readFileSync(join(root, "backend", "prisma", "seed", "sample-data.ts"), "utf8");
const superAdminEmail = /SUPER_ADMIN_EMAIL = '([^']+)'/.exec(seed)![1]!;
const superAdminPassword = /DEVELOPMENT_SUPER_ADMIN_PASSWORD = '([^']+)'/.exec(seed)![1]!;
const sample = [
  ...[...seed.matchAll(/email: '([^']+)', role: '([a-z]+)'/g)].map((match) => ({ email: match[1]!, role: match[2]! })),
  ...[...seed.matchAll(/email: SUPER_ADMIN_EMAIL, role: '([a-z]+)'/g)].map((match) => ({ email: superAdminEmail, role: match[1]! })),
];

describe("the development test accounts", () => {
  it("are exactly the sample staff of the seed script", () => {
    expect(sample.length).toBe(3);
    expect(sample.filter((entry) => entry.role === "admin")).toHaveLength(1); // one super admin and two staff
    expect(devAccounts.map((account) => account.email).sort()).toEqual(sample.map((entry) => entry.email).sort());
  });

  it("use the seed's passwords: the shared one, and the super admin's own", () => {
    expect(readFileSync(join(root, "backend", "prisma", "seed", "sample.ts"), "utf8")).toContain(`DEVELOPMENT_STAFF_PASSWORD = '${DEV_PASSWORD}'`);
    expect(devAccounts.find((account) => account.email === superAdminEmail)?.password).toBe(superAdminPassword);
    for (const account of devAccounts.filter((entry) => entry.email !== superAdminEmail)) expect(account.password, account.email).toBe(DEV_PASSWORD);
  });

  it("say what kind of account each is: Super Admin for the admin, Staff for the rest, and Payments for the staff member given that area", () => {
    const withPayments = [...seed.matchAll(/email: '([^']+)'[^}\n]*areas: \[[^\]]*'payments'/g)].map((match) => match[1]!);
    expect(withPayments.length).toBeGreaterThan(0);
    for (const { email, role } of sample) {
      const label = devAccounts.find((account) => account.email === email)?.role ?? "";
      expect(label.startsWith(role === "admin" ? "Super Admin" : "Staff"), email).toBe(true);
      expect(label.includes("Payments"), email).toBe(withPayments.includes(email));
    }
  });
});

describe("in a production build (a beta site is one)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("never carries the real manager's email or password: the sample manager of the beta database stands in", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.resetModules();
    const production = await import("./dev-accounts");
    const text = JSON.stringify(production.devAccounts);
    expect(text).not.toContain(superAdminPassword);
    expect(text).not.toContain(superAdminEmail);
    expect(production.devAccounts[0]).toMatchObject({ email: "admin@example.test", password: DEV_PASSWORD });
    expect(production.devAccounts).toHaveLength(3);
  });
});
