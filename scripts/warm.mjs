// `npm run warm`: opens every page of the website once, so the development server compiles it now and not when someone
// clicks a link (the first visit to a page in `npm run dev` waits for the compiler; later visits are fast).
//   npm run warm                 English pages (about 16 pages)
//   npm run warm -- all          all six languages (about 96 pages, a minute or two)
//   npm run warm -- om ar        the languages you name
// WEB=http://localhost:3001 changes the address. Production builds (`npm run preview`) do not need this.
const base = process.env.WEB ?? "http://localhost:3000";
const all = ["en", "om", "am", "ar", "so", "ti"];
const args = process.argv.slice(2);
const languages = args.includes("all") ? all : args.filter((a) => all.includes(a)).length > 0 ? args.filter((a) => all.includes(a)) : ["en"];
const paths = ["", "umrah", "hajj", "flights", "visas", "hotels", "tours", "gallery", "about", "contact", "faq", "request", "track", "terms", "privacy", "refunds"];
const urls = languages.flatMap((lang) => paths.map((path) => `${base}/${lang}${path ? `/${path}` : ""}`));

let done = 0;
let slow = 0;
const started = Date.now();
async function visit(url) {
  const t0 = Date.now();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    await response.arrayBuffer();
    const ms = Date.now() - t0;
    if (ms > 1500) slow++;
    process.stdout.write(`\r${++done}/${urls.length} ${url.replace(base, "").padEnd(24)} ${String(ms).padStart(5)} ms   `);
  } catch (error) {
    console.error(`\nCould not open ${url}: ${error.message}. Is the website running (npm run dev)?`);
    process.exit(1);
  }
}

// Two at a time: enough to use the compiler, not enough to starve it.
const queue = [...urls];
await Promise.all([0, 1].map(async () => { for (let url = queue.shift(); url; url = queue.shift()) await visit(url); }));
console.log(`\nDone: ${urls.length} pages in ${((Date.now() - started) / 1000).toFixed(1)} s (${slow} needed the compiler). Clicks between them are fast now.`);
