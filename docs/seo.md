# Search engines (SEO): what is built, and what only the owner can do

No one can promise first place on Google. What the site does is make it easy for search engines to understand and trust it; what moves it up is mostly the checklist below.

## Built into the website

- **Titles and descriptions** for every page, in all six languages, written with the words people search for ("Umrah packages from Addis Ababa", "Umrah visa and Dubai visa from Ethiopia"...). They are the `seo` texts in `frontend/src/i18n/dictionaries/*.ts`; the home page's is `meta`. English is the reference; the others are AI drafts until a native speaker reviews them. No prices anywhere (decision D1).
- **Canonical address and the six language versions of each page** (hreflang), so Google shows the right language to the right visitor and does not treat translations as duplicates.
- **Structured data** (JSON-LD): the agency as a `TravelAgency` (name, address, phones, e-mail, social pages, languages, services) and the website, on every page; a breadcrumb on every page with a hero; the FAQ page's questions. The agency's details come from Website > Contact in the Staff Portal, so a change there reaches Google too. Built in `frontend/src/lib/seo.ts`.
- **Sitemap** (`/sitemap.xml`, every page in every language, with the build date) and **robots.txt**. The tracking page and the legal pages are kept out until their text is written. The Staff Portal is never indexed.
- **Speed and mobile**: the pages are static and light (see the speed rules in `AGENTS.md`), which Google rewards.
- **Link previews** (WhatsApp, Telegram, Facebook, X): `frontend/public/brand/share-card.jpg`.

## What only the owner can do (in this order)

1. **Use the agency's own web address, and keep it.** A search engine's trust belongs to the address. `jebelbrighttravel.com` (the one on the letterhead and cards) will carry the agency for years; an address under another company's name will not. Set it in the two Vercel projects (Settings > Domains), set `SITE_URL` to it on both, and in Render `FRONTEND_URL`, `CORS_ORIGINS`, `STAFF_ORIGINS` and `STAFF_PORTAL_URL` (see `docs/deploy-beta.md`). Change it **before** the site is known; moving later loses the standing built up.
2. **Make the old addresses forward to the real one.** In Vercel (Domains), set every other address of the project (`*.vercel.app`) to redirect to the main one, so Google sees one site and not copies.
3. **Google Business Profile** (business.google.com): create or claim "Jebel Bright Travel Agency" at the Jemo 1 office, with the same name, address and phone as the website, the real opening hours, photos of the office and the team, and the website address. For searches like "travel agency Addis Ababa" and "Umrah near me" this matters more than anything on the website. Ask happy travelers to leave reviews.
4. **Google Search Console** (search.google.com/search-console): add the site, choose "HTML tag", copy only the `content="..."` value into `GOOGLE_SITE_VERIFICATION` in the website's Vercel project, redeploy, press Verify. Then Sitemaps > add `sitemap.xml`. Do the same with **Bing Webmaster Tools** (`BING_SITE_VERIFICATION`): Bing also feeds DuckDuckGo and Yahoo.
5. **Write in the words people use.** Fill the Staff Portal's Website texts (About, FAQ, tours, page texts) with real, specific answers (who can go on Umrah from Ethiopia, which documents, how long a visa takes, which hotels and how far from the Haram). Pages that answer real questions get found; thin pages do not.
6. **Be found elsewhere.** Keep the Facebook, Instagram, TikTok, YouTube and Telegram pages filled in (Website > Contact) and link to the website from each of them; a link from a known site (a local directory, a partner, an Ethiopian business listing) helps more than many small ones.
7. **Give it time.** A new site usually takes weeks to be indexed and months to climb. Check Search Console's "Performance" report each month: it shows the real searches that reached the site.
