import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3010";
const output = "/tmp/accelerate-navigation-runtime";
mkdirSync(output, { recursive: true });
const failures = [];

const browser = await chromium.launch({ headless: true });

for (const config of [
  { label: "mobile", viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" },
  { label: "desktop", viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" },
  { label: "reduced", viewport: { width: 430, height: 932 }, reducedMotion: "reduce" },
]) {
  const context = await browser.newContext({
    viewport: config.viewport,
    reducedMotion: config.reducedMotion,
  });
  await context.addInitScript(() => {
    const count = Number(sessionStorage.getItem("accelerate:qa-document-count") || "0") + 1;
    sessionStorage.setItem("accelerate:qa-document-count", String(count));
    window.__adminRouteEntrances = [];
    document.addEventListener("animationstart", (event) => {
      if (
        event.animationName === "admin-route-section-in" &&
        event.target.closest("[data-admin-route-stage]")
      )
        window.__adminRouteEntrances.push({ path: location.pathname });
    });
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 500)
      errors.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });

  // Route readiness is asserted from the rendered destination below. Waiting
  // for global network idleness makes navigation QA hostage to unrelated
  // third-party media and analytics connections.
  await page.goto(`${base}/learn`, { waitUntil: "domcontentloaded" });
  // Direct HTML can precede hydration. A raw DOM click before the runtime
  // mounts is a document navigation, not the client handoff this check owns.
  await page.waitForFunction(
    () =>
      document.documentElement.dataset.navigationPhase === "idle" &&
      document.documentElement.dataset.motionHydrated === "true",
  );
  const publicDocumentCount = await page.evaluate(() =>
    sessionStorage.getItem("accelerate:qa-document-count"),
  );
  const card = page
    .locator('main a[href^="/learn/"]:not([href*="/category/"]):not([href*="/tag/"])')
    .first();
  const article = await card.getAttribute("href");
  const listTitle = await page.title();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 80));
  const publicOrigin = await page.evaluate(() => window.scrollY);
  await card.evaluate((node) => node.click());
  await page.waitForURL(`**${article}`);
  await page.waitForFunction((title) => document.title && document.title !== title, listTitle, {
    timeout: 15_000,
  });
  // Metadata can arrive before the route tree and its two-frame focus handoff.
  // Observe the real destination, rather than guessing at browser frame timing.
  await page
    .waitForFunction(
      (path) =>
        document.querySelector(`[data-route-entry="${path}"]`) &&
        document.activeElement?.matches("h1, [data-route-heading]"),
      article,
      { timeout: 2000 },
    )
    .catch(() => {});
  const publicForward = await page.evaluate(() => ({
    y: window.scrollY,
    animation: getComputedStyle(document.querySelector("[data-route-entry]")).animationName,
    title: document.title,
    focused: document.activeElement?.matches("h1, [data-route-heading]") || false,
    documentCount: sessionStorage.getItem("accelerate:qa-document-count"),
  }));
  if (publicForward.documentCount !== publicDocumentCount)
    failures.push(`${config.label}: public forward navigation reloaded the document`);
  if (publicForward.y > 2)
    failures.push(`${config.label}: public forward navigation landed at ${publicForward.y}px`);
  if (
    config.reducedMotion === "no-preference" &&
    !publicForward.animation.includes("route-entry-in")
  )
    failures.push(`${config.label}: public route entrance did not run`);
  if (config.reducedMotion === "reduce" && publicForward.animation !== "none")
    failures.push("reduced: public route entrance remained animated");
  if (!publicForward.title || publicForward.title === listTitle)
    failures.push(
      `${config.label}: public destination title is not contextual (${publicForward.title})`,
    );
  if (!publicForward.focused)
    failures.push(
      `${config.label}: public forward navigation did not focus the destination heading`,
    );
  await page.goBack();
  await page.waitForTimeout(1_050);
  const publicRestored = await page.evaluate(() => window.scrollY);
  if (Math.abs(publicRestored - publicOrigin) > 2)
    failures.push(
      `${config.label}: public history restored ${publicRestored}px instead of ${publicOrigin}px`,
    );

  await page.goto(`${base}/demo/command-center/northline-roofing/today`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator(".admin-main").waitFor({ state: "visible", timeout: 15_000 });
  await page.locator('[data-today-module="attention"]').waitFor();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    document.querySelector(".admin-main").scrollTop = 900;
  });
  await page.waitForTimeout(30);
  const adminOrigin = await page.evaluate(() => document.querySelector(".admin-main").scrollTop);
  const contacts = page
    .locator('a[href="/demo/command-center/northline-roofing/contacts"]:visible')
    .first();
  if (!(await contacts.count()))
    failures.push(`${config.label}: scenario-aware Contacts link is missing`);
  else await contacts.evaluate((node) => node.click());
  await page.waitForURL("**/northline-roofing/contacts");
  await page.waitForFunction(
    () => document.title === "Contacts | Northline Roofing & Exteriors Demo",
    undefined,
    { timeout: 15_000 },
  );
  await page.waitForTimeout(48);
  const earlyFallback = await page.evaluate(() => {
    const fallback = document.querySelector("[data-admin-route-loading]");
    return fallback ? Number(getComputedStyle(fallback).opacity) : null;
  });
  if (config.reducedMotion === "no-preference" && earlyFallback !== null && earlyFallback < 0.1) {
    failures.push(
      `${config.label}: admin fallback left a blank intermediate frame (${earlyFallback})`,
    );
  }
  await page
    .locator("[data-admin-route-loading]")
    .waitFor({ state: "detached", timeout: 15_000 })
    .catch(() => {});
  if (config.reducedMotion === "no-preference")
    await page.waitForFunction(() =>
      window.__adminRouteEntrances.some((entry) => entry.path === location.pathname),
    );
  const adminEntrance = await page.evaluate(() => ({
    fallback: document.querySelectorAll("[data-admin-route-loading]").length,
    contentAnimations: window.__adminRouteEntrances.filter(
      (entry) => entry.path === location.pathname,
    ).length,
  }));
  if (adminEntrance.fallback)
    failures.push(`${config.label}: admin route fallback did not resolve`);
  if (config.reducedMotion === "no-preference" && !adminEntrance.contentAnimations)
    failures.push(`${config.label}: real admin destination did not receive its route entrance`);
  await page.waitForTimeout(1_050);
  const adminForward = await page.evaluate(() => ({
    y: document.querySelector(".admin-main").scrollTop,
    duplicateHeaders: document
      .getAnimations()
      .filter(
        (animation) =>
          animation instanceof CSSAnimation &&
          String(animation.effect?.target?.className || "").includes("admin-page-title"),
      ).length,
    title: document.title,
    focused: document.activeElement?.matches("h1, [data-route-heading]") || false,
  }));
  if (adminForward.y > 2)
    failures.push(`${config.label}: admin forward navigation landed at ${adminForward.y}px`);
  if (adminForward.duplicateHeaders)
    failures.push(
      `${config.label}: admin header retained ${adminForward.duplicateHeaders} duplicate entrance animations`,
    );
  if (config.reducedMotion === "reduce" && adminEntrance.contentAnimations)
    failures.push("reduced: admin route entrance remained animated");
  if (adminForward.title !== "Contacts | Northline Roofing & Exteriors Demo")
    failures.push(`${config.label}: demo title is not contextual (${adminForward.title})`);
  if (!adminForward.focused)
    failures.push(
      `${config.label}: admin forward navigation did not focus the destination heading`,
    );
  await page.goBack();
  await page.waitForTimeout(1_050);
  const adminRestored = await page.evaluate(() => document.querySelector(".admin-main").scrollTop);
  if (Math.abs(adminRestored - adminOrigin) > 2)
    failures.push(
      `${config.label}: admin history restored ${adminRestored}px instead of ${adminOrigin}px`,
    );

  if (config.label === "mobile") {
    await page.getByRole("button", { name: "Open More" }).click();
    await page.getByRole("button", { name: "Open demo controls" }).click();
    const documentCount = await page.evaluate(() =>
      sessionStorage.getItem("accelerate:qa-document-count"),
    );
    await page.getByLabel("Demo business").selectOption("alder-ridge-law");
    await page.waitForURL("**/alder-ridge-law/today");
    await page.waitForTimeout(120);
    const scenarioState = await page.evaluate(() => ({
      count: sessionStorage.getItem("accelerate:qa-document-count"),
      title: document.querySelector(".admin-mobile-header")?.textContent || "",
      documentTitle: document.title,
      y: document.querySelector(".admin-main")?.scrollTop || 0,
    }));
    if (scenarioState.count !== documentCount)
      failures.push("mobile: scenario switch caused a full document reload");
    if (!scenarioState.title.includes("Alder Ridge"))
      failures.push("mobile: scenario identity did not update after client navigation");
    if (scenarioState.documentTitle !== "Today | Alder Ridge Injury Law Demo")
      failures.push(`mobile: scenario title did not update (${scenarioState.documentTitle})`);
    if (scenarioState.y > 2)
      failures.push(`mobile: scenario switch landed at ${scenarioState.y}px`);
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 2,
  );
  if (overflow) failures.push(`${config.label}: navigation flow caused horizontal overflow`);
  if (errors.length) failures.push(`${config.label}: runtime errors: ${errors.join(" | ")}`);
  await page.screenshot({ path: `${output}/${config.label}.png`, fullPage: false });
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(JSON.stringify({ result: "passed", screenshots: output }, null, 2));
