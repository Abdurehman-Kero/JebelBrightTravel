// DEVELOPMENT AND BETA ONLY: the sample staff accounts that `npm run db:seed` creates (backend/prisma/seed/sample-data.ts), offered as
// a dropdown on the sign-in page so a developer can sign in and out with two clicks.
//
// To remove it before launch: delete this file, components/auth/DevAccountPicker.tsx, dev-accounts.test.ts, and the marked
// block (`DevAccountPicker`, with its `dynamic` import) in components/auth/SignInForm.tsx. Nothing else knows about it.
//
// It is never part of a production build unless the beta switch is on: SignInForm imports the picker (and so this file) only when
// NODE_ENV is not "production" (what `next build` sets), so it shows with `npm run dev` and not with `npm run preview` / a server.
//
// THE SUPER ADMIN'S PASSWORD IS FOR DEVELOPMENT ONLY. The first entry below is chosen with `process.env.NODE_ENV`, which Next.js replaces
// when it builds, so in a production build (a beta site included) the real manager's email and password are cut out of the code and
// the entry is the shared sample manager of the beta database instead. `dev-accounts.test.ts` checks it, and a search of
// `staff/.next/static` for the password after `npm run build -w staff` must find nothing (see SignInForm.tsx).

/** The password of every sample account except the super admin (backend `DEVELOPMENT_STAFF_PASSWORD`). */
export const DEV_PASSWORD = "jebel-dev-password";

export type DevAccount = { name: string; email: string; role: string; password: string };

const superAdmin: DevAccount | null =
  process.env.NODE_ENV !== "production"
    ? { name: "Super Admin", email: "jebelbright@gmail.com", role: "Super Admin: opens everything", password: "abbajabal@0974" }
    : null;

export const devAccounts: DevAccount[] = [
  superAdmin ?? { name: "Sample Super Admin", email: "admin@example.test", role: "Super Admin: opens everything", password: DEV_PASSWORD },
  { name: "Hanan Abdi", email: "hanan@example.test", role: "Staff: default access", password: DEV_PASSWORD },
  { name: "Selam Tesfaye", email: "selam@example.test", role: "Staff: also Payments", password: DEV_PASSWORD },
];
