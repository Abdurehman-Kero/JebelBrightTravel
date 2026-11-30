// Runs after `npm install` at the repo root: builds @jebel/shared (every app needs it) and generates the API's database client.
// Only the API uses the database client, and the API's own build (backend `build` script) runs `prisma generate` again. A host that builds
// only the website or the Staff Portal (Vercel) may not have the `prisma` tool at install time; there that step must not fail the install,
// so a failure is reported and skipped. Building @jebel/shared still fails the install if it breaks, because every app needs it.
import { execSync } from "node:child_process";

const run = (command) => execSync(command, { stdio: "inherit" });

run("npm run build:shared");

try {
  run("npm run db:generate -w backend");
} catch {
  console.warn("postinstall: could not generate the database client here. Only the API needs it, and its own build generates it.");
}
