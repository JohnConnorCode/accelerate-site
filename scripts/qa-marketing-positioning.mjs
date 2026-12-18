import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.env.QA_BASE ?? "http://localhost:3011";
const output = "/tmp/accelerate-positioning-qa";
const routes = [
  "/",
  "/services",
  "/industries",
  "/industries/home-services",
  "/command-center",
  "/about",
  "/contact",
  "/roofing",
];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "short-phone", width: 390, height: 667 },
  { name: "phone", width: 390, height: 844 },
  { name: "tall-phone", width: 430, height: 932 },
];

mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const failures = [];

for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const runtimeErrors = [];
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const value = message.text();
    // Existing Framer Motion SSR transforms and Calendly's blocked third-party
    // storage request are development-only diagnostics, not page failures.
    if (
      value.includes("A tree hydrated but some attributes") ||
      value.includes("requestStorageAccess: Permission denied")
    )
      return;
    runtimeErrors.push(`console: ${value}`);
  });
  page.on("pageerror", (error) => {
    if (error.message.includes("Hydration failed because the server rendered HTML didn't match"))
      return;
    runtimeErrors.push(`page: ${error.message}`);
  });
  page.on("requestfailed", (request) => {
    // Playwright's next page.goto cancels speculative Next.js RSC prefetches.
    if (request.url().includes("_rsc=") && request.failure()?.errorText === "net::ERR_ABORTED")
      return;
    if (request.url().startsWith(base)) {
      runtimeErrors.push(
        `request: ${request.method()} ${request.url()} (${request.failure()?.errorText ?? "failed"})`,
      );
    }
  });

  for (const route of routes) {
    const response = await page.goto(`${base}${route}`, {
      waitUntil: "networkidle",
      timeout: 60_000,
    });
    if (!response?.ok())
      failures.push(`${viewport.name} ${route}: HTTP ${response?.status() ?? "no response"}`);

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
    }));
    if (dimensions.page > dimensions.viewport + 1) {
      failures.push(
        `${viewport.name} ${route}: horizontal overflow ${dimensions.page}px > ${dimensions.viewport}px`,
      );
    }

    if (route === "/") {
      // Reduced motion keeps the complete headline and action static.
      await page.waitForTimeout(1_600);
      await page.screenshot({ path: `${output}/home-${viewport.name}.png`, fullPage: false });
      const visibility = await page.evaluate(() => ({
        heading: Number.parseFloat(
          getComputedStyle(document.querySelector("#landing-hero-title")).opacity,
        ),
        cta: Number.parseFloat(getComputedStyle(document.querySelector(".lh-cta")).opacity),
      }));
      if (visibility.heading < 0.99 || visibility.cta < 0.99)
        failures.push(`${viewport.name} /: reduced-motion hero content is not fully visible`);
    }
  }

  await page.goto(`${base}/`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.keyboard.press("Tab");
  const focusTag = await page.evaluate(() => document.activeElement?.tagName ?? "");
  if (!focusTag || focusTag === "BODY")
    failures.push(`${viewport.name} /: keyboard focus did not enter the page`);
  failures.push(...runtimeErrors.map((error) => `${viewport.name}: ${error}`));
  await context.close();
}

const motionContext = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
  reducedMotion: "no-preference",
});
const motionPage = await motionContext.newPage();
await motionPage.goto(`${base}/`, { waitUntil: "networkidle", timeout: 60_000 });
await motionPage.waitForTimeout(1_600);
const hero = await motionPage.evaluate(() => {
  const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
  const header = rect(".site-header");
  const title = rect("#landing-hero-title");
  const support = rect(".lh-sub");
  const cta = rect(".lh-cta");
  return {
    headerGap: title.top - header.bottom,
    copyGap: support.top - title.bottom,
    actionGap: cta.top - support.bottom,
    headingOpacity: Number.parseFloat(
      getComputedStyle(document.querySelector("#landing-hero-title")).opacity,
    ),
    ctaOpacity: Number.parseFloat(getComputedStyle(document.querySelector(".lh-cta")).opacity),
    ctaBottom: rect(".lh-actions").bottom,
    visualTop: rect(".landing-hero-visual").top,
    viewportHeight: innerHeight,
  };
});
if (hero.headerGap < 20)
  failures.push(`phone hero: only ${hero.headerGap.toFixed(1)}px below the header`);
if (hero.copyGap < 8 || hero.copyGap > 48)
  failures.push(`phone hero: ${hero.copyGap.toFixed(1)}px between headline and support copy`);
if (hero.actionGap < 12 || hero.actionGap > 48)
  failures.push(`phone hero: ${hero.actionGap.toFixed(1)}px between support copy and CTA`);
if (hero.headingOpacity < 0.99 || hero.ctaOpacity < 0.99 || hero.ctaBottom > hero.viewportHeight)
  failures.push("phone hero: headline or CTA is hidden after the short entrance");
if (hero.visualTop < hero.ctaBottom + 16)
  failures.push(
    `phone hero: the live demo crowds the booking action (${hero.visualTop.toFixed(1)}px)`,
  );
await motionPage.screenshot({ path: `${output}/home-phone-motion-settled.png`, fullPage: false });
// The first section after the hero reveals as it scrolls into view.
const firstReveal = motionPage.locator(".landing-hero ~ section [data-reveal]").first();
await firstReveal.scrollIntoViewIfNeeded();
await motionPage.waitForTimeout(1100);
const revealed = await firstReveal.evaluate(
  (node) => node.hasAttribute("data-revealed") && Number(getComputedStyle(node).opacity) > 0.99,
);
if (!revealed) failures.push("phone homepage: the first section did not reveal on scroll");
await motionPage.screenshot({ path: `${output}/home-phone-section.png`, fullPage: false });
await motionContext.close();
await browser.close();

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `Marketing positioning QA passed across ${routes.length} routes and ${viewports.length} viewports.`,
);
console.log(`Screenshots: ${output}`);
