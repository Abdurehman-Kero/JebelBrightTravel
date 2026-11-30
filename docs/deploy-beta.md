# Beta deployment: Render (API) + Vercel (site and Staff Portal)

Three things run separately: **the API** (Render), **the public website** (Vercel project 1, folder `frontend`) and **the Staff Portal** (Vercel project 2, folder `staff`). The database is PostgreSQL.

Names used below: API `https://jebel-api.onrender.com`, site `https://jebel-site.vercel.app`, portal `https://jebel-staff.vercel.app`. Use your own; choose the two Vercel project names first so you know their addresses.

## 0. Put the code on GitHub
Push the whole repository (the three apps are one repo). `.env` files are ignored by git; never commit them.

## 1. Database (Neon, free, does not expire)
1. neon.tech > new project > copy the **connection string** (it ends with `?sslmode=require`). This is `DATABASE_URL`.
2. (Render's own free Postgres works too, but it is deleted after 30 days.)

## 2. API on Render
New > **Web Service** > your repo. Runtime **Node**, plan **Free**, root directory empty (repo root).

| Setting | Value |
|---|---|
| Build command | `npm install --include=dev && npm run build:shared && npm run build -w backend && npm run db:deploy` |
| Start command | `npm run start:prod -w backend` |
| Health check path | `/api/health` |

`db:deploy` creates all tables on every deploy (safe to repeat).

**Environment variables (Render > Environment):**
```
NODE_VERSION=22
NODE_ENV=production
HOST=0.0.0.0
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
CORS_ORIGINS=https://jebel-site.vercel.app
STAFF_ORIGINS=https://jebel-staff.vercel.app
STAFF_PORTAL_URL=https://jebel-staff.vercel.app
FRONTEND_URL=https://jebel-site.vercel.app
REVALIDATE_SECRET=<a long random value, at least 16 characters>
STORAGE_DRIVER=local
STORAGE_ROOT=/tmp/jebel-storage
AUTH_COOKIE_SECURE=true
```
Render sets `PORT` itself. Optional: `SMTP_URL`, `MAIL_FROM`, `REQUEST_NOTIFY_EMAILS` (emails; without them nothing is emailed and the Inbox still gets every request).

On the free plan the server has **no disk**: pictures and documents uploaded in the portal are lost when it restarts or redeploys. Fine for a beta. For permanent files use a free Cloudflare R2 account with two buckets and set `STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_PRIVATE_BUCKET` (a different one), `S3_REGION=auto`, `S3_ENDPOINT`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.

Free Render servers sleep after 15 minutes without a visit: the first request after that takes about a minute. Open `https://jebel-api.onrender.com/api/health` before a demo.

## 3. Fill the database (once, from your computer)
PowerShell, in the repo folder (use the same `DATABASE_URL` as above):
```
$env:DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
npm install
npm run db:seed -- --no-pictures
```
This adds the reference data (services, FAQ, Umrah levels, page texts) and the beta accounts and sample bookings:

| Account | Password | Can |
|---|---|---|
| `admin@example.test` (Manager) | `jebel-dev-password` | everything |
| `hanan@example.test` (Staff) | `jebel-dev-password` | customers, Umrah & Hajj, Website |
| `selam@example.test` (Staff) | `jebel-dev-password` | same, and Payments |

Everyone who knows the address can sign in with these: share the beta link only with testers, and use **Change password** after the first sign-in. For the real launch skip this step and make the real manager with `npm run staff -- create --email you@example.com --name "Your Name" --role admin` (same `DATABASE_URL`).

## 4. Website on Vercel (project 1)
Add New > Project > your repo. **Root Directory: `frontend`** (leave "Include source files outside of the Root Directory" on). Framework Next.js, Node **22.x** (Settings > General).

```
API_ORIGIN=https://jebel-api.onrender.com
SITE_URL=https://jebel-site.vercel.app
REVALIDATE_SECRET=<the same value as on Render>
```

## 5. Staff Portal on Vercel (project 2)
Add New > Project > the same repo again. **Root Directory: `staff`**, Node 22.x.

```
API_ORIGIN=https://jebel-api.onrender.com
SITE_URL=https://jebel-site.vercel.app
NEXT_PUBLIC_BETA_ACCOUNTS=true
```
`NEXT_PUBLIC_BETA_ACCOUNTS=true` shows the "Test account" list on the sign-in page (Manager + 2 staff). It is read when the app is **built**: change it, then redeploy. Leave it out for the real launch.

## 6. Order and checks
1. Render first (step 2; the four address variables may be guesses at first), 2. seed (step 3), 3. both Vercel projects (steps 4 and 5), 4. check the four address variables on Render are the real Vercel addresses and **restart** the Render service.
5. `.../api/health` shows `ok`; the site opens in all six languages; the portal sign-in page lists the three test accounts; sign in as the manager, open Inbox and Bookings.
6. On the site send a request from "Request details"; it appears in the portal Inbox within seconds.

Any change to `API_ORIGIN` needs a Vercel redeploy (it is baked into the build). If the portal says it cannot reach the server, wait a minute (the free API was asleep) and reload.
