// Browser QA for the homepage: the hero and its interactive operations map (HeroFlow).
//
// On a phone and a desktop, in Chromium (and WebKit with --webkit), with motion on and off:
// the headline and the booking button are fully visible, nothing scrolls sideways and the page
// logs no errors; the map runs and answers the visitor (a channel sends work in, a kind of work
// filters the feed, a question types its answer); and a round trip through the mobile menu brings
// the hero back intact.
//
//   PLAYWRIGHT_BASE_URL=http://localhost:3010 node scripts/qa-home-flow.mjs [--webkit]
//   HERO_QA_TARGET_URL=https://www.acceleratewith.us/ node scripts/qa-home-flow.mjs --webkit
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, webkit } from "playwright";

const hosted = process.env.HERO_QA_TARGET_URL;
if (hosted) {
  const target = new URL(hosted);
  if (
    target.protocol !== "https:" ||
    target.port ||
    target.username ||
    target.password ||
    target.pathname !== "/" ||
    target.search ||
    target.hash ||
    !(
      target.hostname === "www.acceleratewith.us" ||
      /^accelerate-site-[a-z0-9]+-john-connors-projects-d9df1dfe\.vercel\.app$/.test(
        target.hostname,
      )
    )
  )
    throw new Error("Hosted homepage QA requires an exact authorized Accelerate homepage URL.");
}
const base = (hosted || process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3010").replace(
  /\/$/,
  "",
);
const output = "/tmp/accelerate-home-flow";
await mkdir(output, { recursive: true });

const engines = process.argv.includes("--webkit") ? { chromium, webkit } : { chromium };
const viewports = [
  { name: "phone", width: 390, height: 844, mobile: true },
  { name: "desktop", width: 1440, height: 1000, mobile: false },
];
const failures = [];
const results = [];

/** Advisory browser messages that are not page errors. */
const ignorable = (text) =>
  text.includes("was delivered in report-only mode, but does not specify a 'report-to'");

for (const [engine, launcher] of Object.entries(engines)) {
  const browser = await launcher.launch();
  for (const viewport of viewports) {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const label = `${engine} ${viewport.name} ${reducedMotion === "reduce" ? "still" : "motion"}`;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: engine === "chromium" ? viewport.mobile : undefined,
        hasTouch: viewport.mobile,
        reducedMotion,
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => {
        if (message.type() === "error" && !ignorable(message.text())) errors.push(message.text());
      });
      try {
        await page.goto(`${base}/`, { waitUntil: "load", timeout: 60_000 });
        await page.locator(".landing-hero").waitFor();
        // The hero's entrance finishes in about 2.8 seconds; under reduced motion it is still.
        await page.waitForTimeout(reducedMotion === "reduce" ? 400 : 3200);

        const hero = await page.evaluate(() => {
          const opacity = (selector) =>
            Number(getComputedStyle(document.querySelector(selector)).opacity);
          const actions = document.querySelector(".lh-actions").getBoundingClientRect();
          return {
            title: opacity("#landing-hero-title"),
            cta: opacity(".lh-cta"),
            ctaInView: actions.bottom <= innerHeight,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        if (hero.title < 0.99 || hero.cta < 0.99)
          failures.push(`${label}: the headline or booking button is not fully visible`);
        if (!hero.ctaInView)
          failures.push(`${label}: the booking button is below the first screen`);
        if (hero.overflow) failures.push(`${label}: the page scrolls sideways`);

        // The map is on screen and answers the visitor.
        const map = page.locator(".hf");
        // The map drifts gently, so scroll to it directly rather than waiting for it to rest.
        await map.evaluate((node) => node.scrollIntoView({ block: "center" }));
        const firstRow = () => page.locator(".hf-row-text").first().textContent();
        const before = await firstRow();
        await page.locator('.hf-chip--source[data-source="4"]').evaluate((node) => node.click());
        await page.waitForTimeout(400);
        const sent = await firstRow();
        if (!sent || sent === before)
          failures.push(`${label}: tapping a channel did not send work into the feed`);

        const outcome = page.locator('.hf-chip--outcome[data-outcome="2"]');
        await outcome.evaluate((node) => node.click());
        if ((await outcome.getAttribute("aria-pressed")) !== "true")
          failures.push(`${label}: tapping a kind of work did not filter the feed`);
        await outcome.evaluate((node) => node.click());

        // Press the button itself: on a phone the floating booking bar can sit over it.
        await page
          .locator(".hf-q")
          .first()
          .evaluate((node) => node.click());
        await page.waitForTimeout(reducedMotion === "reduce" ? 300 : 2600);
        const answer = await page.locator(".hf-answer p").textContent();
        if (!answer || answer.trim().length < 40)
          failures.push(`${label}: asking a question did not produce an answer`);

        await page.screenshot({
          path: `${output}/${engine}-${viewport.name}-${reducedMotion}.png`,
          clip: await map.boundingBox(),
        });

        // A round trip through the phone menu brings the hero back intact.
        if (viewport.mobile && reducedMotion === "no-preference") {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.getByRole("button", { name: "Open navigation menu" }).click();
          await page.waitForFunction(() => document.body.dataset.mobileNavigation === "open");
          await page.locator('#mobile-site-navigation a[href="/services"]').first().click();
          await page.waitForURL(`${base}/services`);
          await page.locator('header a[href="/"]').first().click();
          await page.waitForURL(`${base}/`);
          await page.locator(".landing-hero .hf").waitFor();
          await page.waitForTimeout(3200);
          const back = await page.evaluate(() =>
            Number(getComputedStyle(document.querySelector("#landing-hero-title")).opacity),
          );
          if (back < 0.99)
            failures.push(`${label}: the hero did not return after the menu round trip`);
        }
      } catch (error) {
        failures.push(`${label}: ${error instanceof Error ? error.message.split("\n")[0] : error}`);
      }
      failures.push(...errors.map((error) => `${label}: page error: ${error}`));
      results.push({ label, errors: errors.length });
      await context.close();
    }
  }
  await browser.close();
}

const report = { base, result: failures.length ? "failed" : "passed", results, failures };
await writeFile(`${output}/results.json`, `${JSON.stringify(report, null, 2)}\n`);
if (failures.length) {
  console.error(JSON.stringify(report, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ result: "passed", checks: results.length, output }));
