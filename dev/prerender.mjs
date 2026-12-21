import { existsSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright";
import { preview, loadEnv } from "vite";
import { slug } from "../src/lib/format.ts";
const env = loadEnv("production", process.cwd());
const url = env.VITE_SUPABASE_URL,
  key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const site = env.VITE_SITE_URL?.replace(/\/$/, "");
let snapshot;
if (url || key) {
  if (!url || !key || !site || !/^https:\/\/[a-z0-9.-]+$/i.test(site))
    throw Error(
      "Provide both public Supabase settings and your HTTPS site origin",
    );
  const response = await fetch(url + "/rest/v1/rpc/lms", {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "snapshot", p: {} }),
  });
  if (!response.ok) throw Error("Public snapshot unavailable");
  snapshot = await response.json();
} else {
  const { database } = await import("./database.ts");
  const dev = await database();
  snapshot = await dev.call(null, "snapshot");
  await dev.db.close();
  if (snapshot.me || snapshot.lessons.some((l) => l.body !== null))
    throw Error("Unsafe demo snapshot");
  writeFileSync("dist/demo.json", JSON.stringify(snapshot));
  console.warn(
    "Read-only development build. Configure public Supabase settings before deployment.",
  );
}
if (snapshot.me) throw Error("Snapshot must be anonymous");
const pages = snapshot.courses
  .filter((c) => c.status === "published" && /^[\w-]+$/.test(c.id))
  .map((c) => "/courses/" + c.id + "/" + slug(c.title));
const urls = [
  "/",
  "/courses",
  "/categories",
  "/live",
  "/pricing",
  "/bundles",
  "/about",
  "/faq",
  "/verify",
  "/help",
  "/contact",
  ...pages,
];
writeFileSync(
  "dist/robots.txt",
  site && url
    ? "User-agent: *\nAllow: /\nDisallow: /dashboard\nSitemap: " +
        site +
        "/sitemap.xml"
    : "User-agent: *\nDisallow: /\n",
);
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (site && url
      ? urls.map((u) => "<url><loc>" + site + u + "</loc></url>").join("")
      : "") +
    "</urlset>",
);
const fonts = readdirSync("dist/assets")
  .filter(
    (name) => name.includes("-latin-wght-normal-") && name.endsWith(".woff2"),
  )
  .map(
    (name) =>
      '<link rel="preload" href="/assets/' +
      name +
      '" as="font" type="font/woff2" crossorigin>',
  )
  .join("");
const server = await preview({
  preview: { host: "127.0.0.1", port: 4278, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  const page = await browser.newPage();
  if (url)
    await page.route(url + "/**", async (route) =>
      route.fulfill({
        json: snapshot,
        headers: { "Access-Control-Allow-Origin": "*" },
      }),
    );
  for (const route of [...pages, "/"]) {
    await page.goto("http://127.0.0.1:4278" + route);
    await page.waitForSelector(route === "/" ? ".hero" : "aside.sticky");
    await page.evaluate(() => {
      document
        .querySelectorAll('script[type="application/ld+json"]')
        .forEach((e) => {
          e.textContent = e.textContent.replaceAll("<", "\\u003c");
        });
    });
    const dir = "dist" + route;
    mkdirSync(dir, { recursive: true });
    const html = (await page.content()).replace("<head>", "<head>" + fonts);
    writeFileSync(dir + "/index.html", html);
  }
  console.log("Rendered home and " + pages.length + " public course pages");
} finally {
  await browser?.close();
  await server.close();
}
