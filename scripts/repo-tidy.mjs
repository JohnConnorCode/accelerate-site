#!/usr/bin/env node
/**
 * Clears finished working copies off this machine. Every agent works in its own copy of the
 * repository, and each copy grows to about a gigabyte once it has packages and a build.
 *
 *   npm run tidy              lists what would go and why (changes nothing)
 *   npm run tidy -- --apply   does it
 *
 * The post-checkout hook runs `--apply` whenever a new copy is made, so copies cannot pile up.
 *
 * A copy is removed only when nothing in it could be lost: no unsaved files, every commit is on
 * the remote, its private settings file is the main checkout's, no program is running in it, and
 * it has been idle for REMOVE_DAYS (or its work is in
 * main and it has been idle for a day). The branch stays. A copy that is idle but still holds
 * unsaved work keeps every source file and loses only its packages and builds, which `npm ci` and
 * `npm run build` put back.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { basename, dirname, join, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const REMOVE_DAYS = 7;
export const MERGED_DAYS = 1;
export const STRIP_DAYS = 2;
const REBUILDABLE = /^(node_modules|\.next(-.*)?|out|coverage|test-results|playwright-report)$/;

/** What to do with one copy. Pure, so the rules can be tested without touching a disk. */
export function decide(copy) {
  if (copy.primary) return { action: "keep", why: "the main checkout" };
  if (copy.current) return { action: "keep", why: "you are in it" };
  if (copy.locked) return { action: "keep", why: "locked" };
  if (copy.busy !== false) return { action: "keep", why: "a program is running in it" };
  const safe = copy.unsaved === 0 && copy.unpublished === 0;
  if (safe && copy.merged && copy.idleDays >= MERGED_DAYS)
    return { action: "remove", why: "its work is in main" };
  if (safe && copy.idleDays >= REMOVE_DAYS)
    return { action: "remove", why: `published and idle for ${Math.floor(copy.idleDays)} days` };
  if (copy.idleDays >= STRIP_DAYS)
    return {
      action: "strip",
      why: safe
        ? `idle for ${Math.floor(copy.idleDays)} days`
        : `holds ${copy.unsaved} unsaved files and ${copy.unpublished} unpublished commits`,
    };
  return { action: "keep", why: "recently used" };
}

const git = (cwd, ...args) =>
  execFileSync("git", ["-C", cwd, ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
const lines = (text) => (text ? text.split("\n") : []);

/** Folders some program is working in. Null when that cannot be read, so nothing is touched. */
function openFolders() {
  try {
    const out = execFileSync("lsof", ["-w", "-d", "cwd", "-Fn"], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
    return lines(out)
      .filter((line) => line.startsWith("n"))
      .map((line) => line.slice(1));
  } catch (error) {
    // lsof exits 1 when it could not read some other user's program, and still prints the rest.
    const out = String(error.stdout || "");
    return out
      ? lines(out)
          .filter((l) => l.startsWith("n"))
          .map((l) => l.slice(1))
      : null;
  }
}

/** Private settings Git ignores: a copy whose file differs from the main checkout's keeps it. */
function ownSettings(path, primary) {
  return readdirSync(path).filter(
    (name) =>
      /^\.env(\..+)?$/.test(name) &&
      name !== ".env.example" &&
      !(
        existsSync(join(primary, name)) &&
        readFileSync(join(primary, name)).equals(readFileSync(join(path, name)))
      ),
  );
}

function listCopies(cwd) {
  const open = openFolders();
  const here = realpathSync(git(cwd, "rev-parse", "--show-toplevel"));
  const records = git(cwd, "worktree", "list", "--porcelain").split("\n\n").filter(Boolean);
  const primary = /^worktree (.+)$/m.exec(records[0])[1];
  return records.flatMap((record, index) => {
    const path = /^worktree (.+)$/m.exec(record)?.[1];
    if (!path || !existsSync(path)) return [];
    const real = realpathSync(path);
    const inside = (folder) => folder === real || folder.startsWith(real + sep);
    const copy = {
      path: real,
      primary: index === 0,
      current: real === here,
      locked: /^locked/m.test(record),
      busy: open ? open.some(inside) : null,
    };
    if (copy.primary || copy.current) return [copy];
    const unsaved = lines(git(path, "status", "--porcelain", "-uall")).map((line) => line.slice(3));
    // Last use is the newest of the last commit or checkout here and any unsaved file.
    const gitDir = git(path, "rev-parse", "--absolute-git-dir");
    const times = [
      join(gitDir, "HEAD"),
      join(gitDir, "logs", "HEAD"),
      ...unsaved.map((f) => join(path, f)),
    ]
      .filter(existsSync)
      .map((file) => statSync(file).mtimeMs);
    return [
      {
        ...copy,
        unsaved: unsaved.length + ownSettings(path, primary).length,
        unpublished: Number(git(path, "rev-list", "--count", "HEAD", "--not", "--remotes")),
        merged: Number(git(path, "rev-list", "--count", "HEAD", "--not", "origin/main")) === 0,
        idleDays: (Date.now() - Math.max(...times)) / 86_400_000,
      },
    ];
  });
}

function rebuildable(path) {
  const found = readdirSync(path)
    .filter((name) => REBUILDABLE.test(name))
    .map((name) => join(path, name));
  const output = join(path, ".vercel", "output");
  return existsSync(output) ? [...found, output] : found;
}

function main() {
  const apply = process.argv.includes("--apply");
  const quiet = process.argv.includes("--quiet");
  const cwd = process.cwd();
  let changed = 0;
  for (const copy of listCopies(cwd)) {
    const { action, why } = decide(copy);
    const parts = action === "strip" ? rebuildable(copy.path) : [];
    if (action === "keep" || (action === "strip" && parts.length === 0)) {
      if (!quiet) console.log(`keep    ${basename(copy.path)}: ${why}`);
      continue;
    }
    changed += 1;
    console.log(`${action === "remove" ? "remove " : "slim   "} ${basename(copy.path)}: ${why}`);
    if (!apply) continue;
    // Git itself refuses to remove a copy with unsaved files: this never passes --force.
    if (action === "remove") {
      rebuildable(copy.path).forEach((folder) => rmSync(folder, { recursive: true, force: true }));
      try {
        git(cwd, "worktree", "remove", copy.path);
      } catch {
        console.log(
          `        kept its files: Git would not remove ${join(basename(dirname(copy.path)), basename(copy.path))}`,
        );
      }
    } else parts.forEach((folder) => rmSync(folder, { recursive: true, force: true }));
  }
  if (apply) git(cwd, "worktree", "prune");
  if (!quiet || changed)
    console.log(apply ? `Tidied ${changed}.` : `${changed} to tidy. Run: npm run tidy -- --apply`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main();
