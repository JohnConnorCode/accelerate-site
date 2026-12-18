/**
 * The public marketing pages that the accelerate-web project serves, when they are split out of
 * the app. MARKETING_SITE_ORIGIN (set only on Accelerate's own hosting) turns the split on:
 * next.config.ts rewrites these paths to that origin, and the proxy keeps the app's client router
 * from trying to render them. Keep this list identical to accelerate-web's
 * src/lib/marketing-routes.ts.
 */
export const marketingPages = [
  "/",
  "/services",
  "/command-center",
  "/command-center/features",
  "/command-center/features/:slug",
  "/command-center/compare",
  "/industries",
  "/industries/:slug",
  "/work",
  "/work/:slug",
  "/about",
  "/team",
  "/team/:slug",
  "/partners",
  "/contact",
  "/chicago",
  "/privacy",
  "/terms",
] as const;

const patterns = marketingPages.map((page) => new RegExp(`^${page.replace(/:[a-z]+/g, "[^/]+")}$`));

/** The marketing project's origin, without a trailing slash, when the split is on. */
export function marketingSiteOrigin() {
  return process.env.MARKETING_SITE_ORIGIN?.replace(/\/$/, "") || undefined;
}

/** True when a pathname is one of the pages the marketing project serves. */
export function isMarketingPath(pathname: string) {
  return patterns.some((pattern) => pattern.test(pathname));
}
