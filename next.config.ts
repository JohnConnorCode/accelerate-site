import { lstatSync, realpathSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { sourceIdentity } from "./scripts/lib/core-release-source.mjs";

// Shared worktree checkouts symlink node_modules to a sibling tree. Turbopack
// only resolves modules inside its root, so a link out of the checkout panics
// the build. Widen the root to the ancestor that holds both the checkout and the
// linked dependencies; a real node_modules directory keeps the default root.
const linkedNodeModules = lstatSync(join(__dirname, "node_modules"), {
  throwIfNoEntry: false,
})?.isSymbolicLink();
let turbopackRoot = __dirname;
if (linkedNodeModules) {
  const dependencies = realpathSync(join(__dirname, "node_modules"));
  while (relative(turbopackRoot, dependencies).split(sep)[0] === "..")
    turbopackRoot = dirname(turbopackRoot);
}

const rawDeploymentId = process.env.NEXT_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA;
// Vercel custom deployment IDs for prebuilt output are user-managed values:
// they cannot use Vercel's reserved `dpl_` prefix and are capped at 32 chars.
const deploymentId = rawDeploymentId?.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const requestedDistDir = process.env.NEXT_DIST_DIR?.trim();
if (requestedDistDir && !/^\.next-[a-z0-9-]+$/.test(requestedDistDir)) {
  throw new Error("NEXT_DIST_DIR must be a repository-local .next-* directory name");
}

/** Where the marketing pages are served from, when they are split out of the app. */
const marketingSiteOrigin = process.env.MARKETING_SITE_ORIGIN?.replace(/\/$/, "");
/** The marketing project's assets load from its own origin, so the policy names it. */
const marketingSource = marketingSiteOrigin ? ` ${marketingSiteOrigin}` : "";
/** The public marketing pages that accelerate-web serves. Every other path stays in the app. */
const marketingPages = [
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
];

const nextConfig: NextConfig = {
  // Public source identity only. Kept in the artifact so deployed forks need no Git checkout.
  env: { ACCELERATE_CORE_IDENTITY: JSON.stringify(sourceIdentity(__dirname)) },

  // Next's required TypeScript pass checks the application only, which keeps it
  // inside the gate's 2 GiB heap. `npm run typecheck`, which CI runs before every
  // build, still checks scripts and every other file in tsconfig.json.
  typescript: { tsconfigPath: "tsconfig.build.json" },
  ...(linkedNodeModules ? { turbopack: { root: turbopackRoot } } : {}),
  // Allows browser verification to use an isolated artifact when another local
  // worktree process is building concurrently. Production remains on `.next`.
  distDir: requestedDistDir || ".next",
  // Next's built-in version-skew protection. Long-lived tabs send this id with
  // App Router requests; a mismatched deployment triggers a hard navigation
  // instead of combining stale route payloads/assets with the current release.
  deploymentId: deploymentId || undefined,

  experimental: {
    // Keep fresh-fork prerendering inside the repository's 3 GiB job budget,
    // including on hosts where Next would spawn a worker for every CPU.
    cpus: 1,
    // Reduce retained compiler memory before Next's required TypeScript pass.
    webpackMemoryOptimizations: true,
    webpackBuildWorker: true,
    // Next 16 auto-enables the runtime deployment-id override inside Vercel's
    // builder. That replaces the documented custom prebuilt id with Vercel's
    // reserved dpl_ id at runtime and produces two bootstrap identities. Keep
    // the build-time custom id serialized into the server output instead.
    runtimeServerDeploymentId: false,
  },

  // Production cache retention exceeds the bounded release builder’s memory budget.
  webpack(config, { dev }) {
    if (!dev) config.cache = false;
    return config;
  },

  // Ensure clean URLs without trailing slashes
  trailingSlash: false,

  // Support MDX pages
  pageExtensions: ["ts", "tsx", "md", "mdx"],

  // Image optimization
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      { pathname: "/**", search: "" },
      // Guide screenshots include a content revision in their optimizer URL.
      { pathname: "/images/docs/**" },
    ],
  },

  // The live Collections decision isolate loads its inspectable source at runtime.
  outputFileTracingIncludes: {
    // Documentation figures also need their bytes when rendered on demand.
    "/docs": ["./public/images/docs/**/*"],
    "/docs/**": ["./public/images/docs/**/*"],
    "/*": [
      "./plugins/receivables-collections/plan.js",
      "./node_modules/pdfjs-dist/legacy/build/*.mjs",
      "./node_modules/@napi-rs/canvas*/**/*",
      "./node_modules/mammoth/**/*",
      "./node_modules/@jitl/quickjs-wasmfile-release-sync/dist/emscripten-module.wasm",
    ],
  },

  // Server external packages that should not be bundled
  serverExternalPackages: [
    "pdfjs-dist",
    "mammoth",
    "@react-pdf/renderer",
    "@jitl/quickjs-wasmfile-release-sync",
  ],

  // Plausible analytics proxy (bypasses ad blockers)
  async rewrites() {
    return {
      // The public marketing pages live in their own project (accelerate-web) so they can change
      // without rebuilding the app. When MARKETING_SITE_ORIGIN is set (only on Accelerate's own
      // hosting) the app serves those pages from it; everything else stays here.
      beforeFiles: marketingSiteOrigin
        ? marketingPages.map((source) => ({
            source,
            destination: `${marketingSiteOrigin}${source}`,
          }))
        : [],
      afterFiles: [
        {
          source: "/js/script.js",
          destination: "https://plausible.io/js/script.tagged-events.js",
        },
        {
          source: "/api/event",
          destination: "https://plausible.io/api/event",
        },
      ],
      fallback: [],
    };
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            // Keep the broad policy in reporting mode until custom connector origins are covered.
            key: "Content-Security-Policy-Report-Only",
            value: `default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'${marketingSource} https://js.stripe.com https://www.googletagmanager.com https://connect.facebook.net https://assets.calendly.com; style-src 'self' 'unsafe-inline'${marketingSource} https://assets.calendly.com; img-src 'self' data: https:; font-src 'self' data:${marketingSource}; connect-src 'self' https://*.stripe.com https://*.stripe.network https://www.google-analytics.com https://*.supabase.co https://calendly.com https://*.calendly.com; frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://calendly.com https://*.calendly.com https://www.youtube-nocookie.com`,
          },
        ],
      },
      {
        source: "/events/:slug/:step(checkout|confirmation)",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/t/:tenantSlug/events/:slug/:step(checkout|confirmation)",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/site-preview",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/command-center-sw.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: ["rehype-slug", ["rehype-autolink-headings", { behavior: "wrap" }]],
  },
});

export default withMDX(nextConfig);
