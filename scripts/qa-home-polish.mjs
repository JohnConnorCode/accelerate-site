// Browser QA for the homepage below the hero (scripts/qa-home-flow.mjs owns the hero and its map).
//
// At four widths in both themes: the sections appear in order, everything below the fold is armed
// and then settles as a reader scrolls to it, nothing overflows sideways, the floating booking bar
// gives way to the page's own booking button, and that button works from the keyboard.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3045";
const output = process.env.HOME_POLISH_OUTPUT || "/tmp/accelerate-home-polish";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname));
mkdirSync(output, { recursive: true });
const sections = [
  "landing-hero-title",
  "ba-title",
  "ps-title",
  "ap-title",
  "gs-title",
  "qa-title",
  "cta-title",
];
const browser = await chromium.launch({ headless: true });

async function check(width, colorScheme) {
  const label = `${width}-${colorScheme}`;
  const context = await browser.newContext({
    viewport: { width, height: 1000 },
    colorScheme,
    reducedMotion: "no-preference",
    hasTouch: width < 1000,
  });
  await context.addInitScript((theme) => localStorage.setItem("theme", theme), colorScheme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForFunction(
    (theme) => document.documentElement.dataset.theme === theme,
    colorScheme,
  );
  await page.waitForFunction(() => document.documentElement.classList.contains("landing-js"));
  const order = await page
    .locator("main section[aria-labelledby]")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-labelledby")));
  assert.deepEqual(order, sections, `${label}: section order`);
  await page.screenshot({ path: `${output}/${label}-hero.png` });

  const blocks = page.locator("main [data-reveal]");
  const pending = await blocks.evaluateAll(
    (nodes) => nodes.filter((node) => !node.hasAttribute("data-revealed")).length,
  );
  assert.ok(pending > 0, `${label}: below-fold content is not armed`);
  for (const block of await blocks.all()) {
    await block.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForFunction(
      (node) =>
        node.hasAttribute("data-revealed") &&
        // The phase story dims every step except the one in focus.
        (getComputedStyle(node).opacity === "1" ||
          Boolean(node.closest('.ps-step:not([data-active="true"])'))),
      await block.elementHandle(),
      { timeout: 5000 },
    );
  }

  for (const id of sections.slice(1)) {
    await page
      .locator(`section[aria-labelledby="${id}"]`)
      .evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(400);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      `${label} ${id}: horizontal overflow`,
    );
    await page.screenshot({ path: `${output}/${label}-${id}.png` });
  }

  // The page's own booking button replaces the floating bar, which returns on the way back up.
  const showStory = () =>
    page
      .locator('section[aria-labelledby="ps-title"]')
      .evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
  await showStory();
  await page.waitForFunction(() => document.body.dataset.mcta === "on");
  const closing = page.locator("section.hd-cta[data-booking-cta]");
  await closing.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => !document.body.hasAttribute("data-mcta"));
  await page.waitForFunction(() => !document.querySelector("[data-dock]"));
  await showStory();
  await page.waitForFunction(() => document.body.dataset.mcta === "on");

  const booking = closing.locator('a[href="/contact"]').first();
  await booking.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL(`${base}/contact`);
  await page.goBack({ waitUntil: "networkidle" });
  await page.locator("#landing-hero-title").waitFor();
  assert.deepEqual(errors, [], `${label}: runtime errors`);
  await context.close();
  return { width, colorScheme, revealedBlocks: pending, status: "passed" };
}

try {
  const results = [];
  for (const width of [320, 390, 768, 1440])
    // The two themes are independent contexts, so they run side by side.
    results.push(...(await Promise.all(["light", "dark"].map((theme) => check(width, theme)))));
  writeFileSync(`${output}/results.json`, JSON.stringify({ status: "passed", results }, null, 2));
  console.log(
    `PASS homepage sections, reveals, booking clearance and keyboard: ${results.length} viewports`,
  );
} finally {
  await browser.close();
}
