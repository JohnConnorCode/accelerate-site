#!/usr/bin/env node
/**
 * Keeps the repository small. Fails when a commit adds a large file, a test screenshot or a log,
 * or when everything together passes the ceiling. Raising a limit is a reviewed change to this
 * file; the usual fix is to compress the image or leave the evidence in the pull request.
 */
import { execFileSync } from "node:child_process";

const MAX_FILE_KB = 800;
const MAX_TOTAL_MB = 60;
/** Generated data the board tools read. */
const LARGE = new Set(["docs/planning/backlog-snapshot.json"]);
const EVIDENCE =
  /^(output|test-results|playwright-report|release-receipts)\/|^docs\/verification\/.*\.(png|jpe?g|webp|gif|mp4|webm)$|\.(log|zip|tar|t?gz|bundle|tsbuildinfo)$/;
/** Shown in a contract that is still in use. */
const EVIDENCE_KEPT = new Set([
  "docs/verification/assets/industry-release-polish/product-gallery.png",
]);

const files = execFileSync("git", ["ls-files", "-s", "-z"], { encoding: "utf8", maxBuffer: 1e8 })
  .split("\0")
  .filter(Boolean)
  .map((entry) => ({ id: entry.split(" ")[1], path: entry.slice(entry.indexOf("\t") + 1) }));
const sizes = execFileSync("git", ["cat-file", "--batch-check=%(objectsize)"], {
  input: files.map((file) => file.id).join("\n"),
  encoding: "utf8",
  maxBuffer: 1e8,
})
  .trim()
  .split("\n")
  .map(Number);

const problems = files.flatMap(({ path }, index) => {
  const kb = Math.round(sizes[index] / 1024);
  if (kb > MAX_FILE_KB && !LARGE.has(path))
    return [`${path} is ${kb} KB (limit ${MAX_FILE_KB} KB)`];
  if (EVIDENCE.test(path) && !EVIDENCE_KEPT.has(path))
    return [`${path} is test output: attach it to the pull request instead`];
  return [];
});
const total = Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1024 / 1024);
if (total > MAX_TOTAL_MB)
  problems.push(`all files together are ${total} MB (limit ${MAX_TOTAL_MB} MB)`);
if (problems.length) {
  console.error(`The repository is getting too big:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`Repository size passed: ${files.length} files, ${total} MB.`);
