# Beta deployment: Render (API) + Vercel (site and Staff Portal)

Three things run separately: **the API** (Render), **the public website** (Vercel project 1, folder `frontend`) and **the Staff Portal** (Vercel project 2, folder `staff`). The database is PostgreSQL.

Names used below: API `https://jebel-api.onrender.com`, site `https://jebel-site.vercel.app`, portal `https://jebel-staff.vercel.app`. Use your own; choose the two Vercel project names first so you know their addresses.

## 0. Put the code on GitHub
Push the whole repository (the three apps are one repo). `.env` files are ignored by git; never commit them.

## 1. Database and files (Neon, free, does not expire)
One Neon project holds the database and the two file buckets (`photos`, `documents`, declared in `neon.ts`). From the repo folder, signed in with `neon login`: `neon deploy` creates the buckets and writes the values into `.env.local` (git-ignored; never commit it). From it you need `DATABASE_URL` (the pooled one, host contains `-pooler`), `DATABASE_URL_UNPOOLED`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` and `AWS_REGION`.

## 2. API on Render
New > **Web Service** > your repo. Runtime **Node**, plan **Free**, **Root Directory empty** (the repo root; with `backend` the build fails with "Missing script: build:shared").

| Setting | Value |
|---|---|
| Build command | `npm install --include=dev && npm run build:shared && npm run build -w backend && DATABASE_URL=$DATABASE_URL_UNPOOLED npm run db:deploy` |
| Start command | `npm run start:prod -w backend` |
| Health check path | `/api/health` |

`db:deploy` creates all tables on every deploy (safe to repeat).

**Environment variables (Render > Environment).** Every one of them is needed; a missing one stops the server with a "✖ ..." line in the log naming it (`HOST` missing shows as "No open ports detected"):
```
NODE_VERSION=22
NODE_ENV=production
HOST=0.0.0.0
DATABASE_URL=<DATABASE_URL from .env.local, the pooled one>
DATABASE_URL_UNPOOLED=<DATABASE_URL_UNPOOLED from .env.local>
CORS_ORIGINS=https://jebel-site.vercel.app
STAFF_ORIGINS=https://jebel-staff.vercel.app
STAFF_PORTAL_URL=https://jebel-staff.vercel.app
FRONTEND_URL=https://jebel-site.vercel.app
REVALIDATE_SECRET=<a long random value, at least 16 characters>
AUTH_COOKIE_SECURE=true
STORAGE_DRIVER=s3
S3_BUCKET=photos
S3_PRIVATE_BUCKET=documents
S3_REGION=us-east-2
S3_ENDPOINT=<AWS_ENDPOINT_URL_S3 from .env.local, starting with https://>
AWS_ACCESS_KEY_ID=<from .env.local>
AWS_SECRET_ACCESS_KEY=<from .env.local>
```
Render sets `PORT` itself. No quotes, no spaces, no trailing `/` on any address. Optional: `BREVO_API_KEY` (or `SMTP_URL`), `MAIL_FROM`, `REQUEST_NOTIFY_EMAILS` (emails; without them nothing is emailed and the Inbox still gets every request).

Pictures and documents live in the Neon buckets, so they survive restarts and redeploys. Check: `https://jebel-api.onrender.com/api/health/ready` shows `{"status":"ok","database":"up"}`.

Free Render servers sleep after 15 minutes without a visit: the first request after that takes about a minute. Open `https://jebel-api.onrender.com/api/health` before a demo.

## 3. Fill the database (once, from your computer)
PowerShell, in the repo folder, with the **direct** address from `.env.local`. `NODE_ENV=development` is needed: in production mode the seed adds no sample accounts. Run it before step 4, because the website's build reads this content from the API.
```
$env:NODE_ENV="development"
$env:DATABASE_URL="<DATABASE_URL_UNPOOLED from .env.local>"
npm install
npm run db:seed -- --no-pictures
```
This adds the reference data (services, FAQ, Umrah levels, page texts) and the beta accounts and sample bookings:

| Account | Password | Can |
|---|---|---|
| `admin@example.test` (Super Admin, sample) | `jebel-dev-password` | everything |
| `hanan@example.test` (Staff) | `jebel-dev-password` | customers, Umrah & Hajj, Website |
| `selam@example.test` (Staff) | `jebel-dev-password` | same, and Payments |

Everyone who knows the address can sign in with these: share the beta link only with testers, and use **Change password** after the first sign-in. The real **Super Admin** `jebelbright@gmail.com` is in the seed too, but in an online database **without a password** (its development password exists only in a database on your computer). Give it one with `npm run staff -- reset-password --email jebelbright@gmail.com` (same `DATABASE_URL`, `NODE_ENV` unset): it prints a temporary password once and the account must choose its own at the first sign-in. For the real launch skip the sample accounts and make the real manager with `npm run staff -- create --email jebelbright@gmail.com --name "Super Admin" --role admin`.

### Email (so new staff get their password link by email)
The Super Admin adds people in **Settings**; each gets an email with a link to choose their own password, and the Super Admin never sees the link. This needs a mail service on Render, otherwise the screen falls back to showing the link to pass on by hand (and the API logs a warning at start-up).

**Render's free plan blocks every outgoing SMTP port (25, 465, 587)**, so Gmail's SMTP fails there with `ETIMEDOUT` ("SMTP connection to smtp.gmail.com:465 failed"). Use Brevo's web API, which goes over HTTPS and is not blocked (free: 300 emails a day):
1. Create a free account at https://www.brevo.com.
2. **Senders, Domains & Dedicated IPs > Senders > Add a sender**: name `Jebel Bright Travel`, address `jebelbright@gmail.com`. Brevo emails a code to that address: enter it to verify.
3. **SMTP & API > API keys > Generate a new API key**. Copy it (it starts with `xkeysib-`).
4. On Render (API service > Environment) add `BREVO_API_KEY` = that key and `MAIL_FROM` = `Jebel Bright Travel <jebelbright@gmail.com>` (exactly the verified sender). Leave `SMTP_URL` out (or delete it): `BREVO_API_KEY` wins anyway. Save; Render redeploys.
A sender on a free address like gmail.com can land in the recipient's spam folder; for the real launch verify the agency's own domain in Brevo (Senders, Domains > Domains: three DNS records) and use an address on it.

Gmail's SMTP (`SMTP_URL=smtps://jebelbright%40gmail.com:APP-PASSWORD@smtp.gmail.com:465`, an app password from Google, `@` written `%40`) only works on a host that allows SMTP (a paid Render instance, a VPS, your own computer). With Gmail the message is always sent from the Gmail account itself (`MAIL_FROM`'s name is kept and its address becomes the Reply-To). If a message cannot be sent the screen shows the mail server's own reason under the warning, and the API log has the same line (`The invitation email to ... was not sent`). Check: add a test person from **Settings**; the screen says "An email ... was sent to ..." and the message arrives (look in spam the first time). The links point to `STAFF_PORTAL_URL`.

### The 14 domestic tour packages (once, after the API **and the website** that know them are live)
Wait for the new website deploy too, so the packages' pages exist when they appear.
The API's deploy adds the new columns (`db:deploy`); the packages and their photos are content, put in from your computer. It completes tours that are already there (same records, their own photos kept), adds the missing ones and never overwrites one that is already complete, so running it again is safe. PowerShell, in the repo folder, with the values from `.env.local` (the same as on Render):
```
$env:DATABASE_URL="<DATABASE_URL_UNPOOLED>"
$env:STORAGE_DRIVER="s3"
$env:S3_BUCKET="photos"
$env:S3_REGION="us-east-2"
$env:S3_ENDPOINT="<AWS_ENDPOINT_URL_S3, starting with https://>"
$env:AWS_ACCESS_KEY_ID="<from .env.local>"
$env:AWS_SECRET_ACCESS_KEY="<from .env.local>"
npm install
npm run build:shared
npm run content:tours -w backend
```
It prints what it added and completed (with the old wording of completed ones). The website shows them within a few minutes. Afterwards close that PowerShell window, so those settings do not stay.

## 4. Website on Vercel (project 1)
Add New > Project > your repo. **Root Directory: `frontend`** (leave "Include source files outside of the Root Directory" on). Framework Next.js, Node **22.x** (Settings > General). Add the variables **before** the first deploy; the build stops with a clear message if `API_ORIGIN` or `SITE_URL` is missing. The API must be awake and seeded (open `/api/health/ready` first), because the build reads the site's content from it.

```
API_ORIGIN=https://jebel-api.onrender.com
SITE_URL=https://jebel-site.vercel.app
REVALIDATE_SECRET=<the same value as on Render>
```

## 5. Staff Portal on Vercel (project 2)
Add New > Project > the same repo again. **Root Directory: `staff`**, Node 22.x.

```
API_ORIGIN=https://jebel-api.onrender.com
NEXT_PUBLIC_BETA_ACCOUNTS=true
```
The portal's "See it on the website" buttons open the address the API has as `FRONTEND_URL` (step 2), so there is nothing to keep right here. (`SITE_URL` here is only a fallback for when the API does not answer.)
`NEXT_PUBLIC_BETA_ACCOUNTS=true` shows the "Test account" list on the sign-in page (Manager + 2 staff). It is read when the app is **built**: change it, then redeploy. Leave it out for the real launch.

## 6. Order and checks
1. Render first (step 2; the four address variables may be guesses at first), 2. seed (step 3), 3. both Vercel projects (steps 4 and 5), 4. check the four address variables on Render are the real Vercel addresses and **restart** the Render service.
5. `.../api/health` shows `ok`; the site opens in all six languages; the portal sign-in page lists the three test accounts; sign in as the manager, open Inbox and Bookings.
6. On the site send a request from "Request details"; it appears in the portal Inbox within seconds.

Any change to `API_ORIGIN` needs a Vercel redeploy (it is baked into the build). If the portal says it cannot reach the server, wait a minute (the free API was asleep) and reload.
