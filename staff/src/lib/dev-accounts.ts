// DEVELOPMENT ONLY: the sample staff accounts that `npm run db:seed` creates (backend/prisma/seed/sample-data.ts), offered as
// a dropdown on the sign-in page so a developer can sign in and out with two clicks.
//
// To remove it before launch: delete this file, components/auth/DevAccountPicker.tsx, dev-accounts.test.ts, and the marked
// block (`DevAccountPicker`, with its `dynamic` import) in components/auth/SignInForm.tsx. Nothing else knows about it.
//
// It is never part of a production build: SignInForm imports the picker (and so this file) only when NODE_ENV is not
// "production" (what `next build` sets), so it shows with `npm run dev` and not with `npm run preview` / a server.
// To sign in during a preview, use `npm run staff -- list` and the password below by hand.
// A search of the build output (see SignInForm.tsx) checks that it stays out.

/** The password of every sample account (backend `DEVELOPMENT_STAFF_PASSWORD`). */
export const DEV_PASSWORD = "jebel-dev-password";

export type DevAccount = { name: string; email: string; role: string };

export const devAccounts: DevAccount[] = [
  { name: "CEO Example", email: "admin@example.test", role: "CEO: opens everything" },
  { name: "Hanan Abdi", email: "hanan@example.test", role: "Staff: default access" },
  { name: "Yusuf Kedir", email: "yusuf@example.test", role: "Staff: default access" },
  { name: "Selam Tesfaye", email: "selam@example.test", role: "Staff: also Payments" },
  { name: "Abdulaziz Nuru", email: "abdulaziz@example.test", role: "Staff: default access" },
  { name: "Mulu Bekele", email: "mulu@example.test", role: "Staff: default access" },
];
