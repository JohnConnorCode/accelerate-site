#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { decide } from "./repo-tidy.mjs";

const idle = { busy: false, unsaved: 0, unpublished: 0, merged: false, idleDays: 30 };
assert.equal(decide(idle).action, "remove");
assert.equal(decide({ ...idle, idleDays: 3 }).action, "strip");
assert.equal(decide({ ...idle, idleDays: 0.5 }).action, "keep");
assert.equal(decide({ ...idle, merged: true, idleDays: 1.5 }).action, "remove");
assert.equal(decide({ ...idle, unsaved: 1 }).action, "strip");
assert.equal(decide({ ...idle, unpublished: 1 }).action, "strip");
for (const guard of [
  { primary: true },
  { current: true },
  { locked: true },
  { busy: true },
  { busy: null },
])
  assert.equal(decide({ ...idle, ...guard }).action, "keep", JSON.stringify(guard));

// The real thing, on a throwaway repository: a finished copy goes, one with unsaved work stays.
const root = mkdtempSync(join(tmpdir(), "repo-tidy-"));
// The hook runs with Git's own variables set; they would point these commands at this repository.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);
const git = (cwd, ...args) =>
  execFileSync(
    "git",
    [
      "-C",
      cwd,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "-c",
      "core.hooksPath=/dev/null",
      ...args,
    ],
    { env, stdio: "pipe" },
  );
try {
  const [remote, main, done, unsaved, settings] = [
    "remote",
    "main",
    "done",
    "unsaved",
    "settings",
  ].map((name) => join(root, name));
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", remote], { env });
  execFileSync("git", ["init", "-q", "-b", "main", main], { env });
  writeFileSync(join(main, ".gitignore"), "node_modules\n.env*\n");
  writeFileSync(join(main, "a.txt"), "a");
  git(main, "add", ".");
  git(main, "commit", "-qm", "first");
  git(main, "remote", "add", "origin", remote);
  git(main, "push", "-q", "origin", "main");
  git(main, "fetch", "-q");
  const old = new Date(Date.now() - 30 * 86_400_000);
  for (const [copy, name] of [
    [done, "done"],
    [unsaved, "unsaved"],
    [settings, "settings"],
  ]) {
    git(main, "worktree", "add", "-q", "-b", name, copy);
    mkdirSync(join(copy, "node_modules"));
    writeFileSync(join(copy, "node_modules", "x"), "x");
  }
  writeFileSync(join(unsaved, "draft.txt"), "keep me");
  writeFileSync(join(settings, ".env.local"), "ONLY=here");
  for (const file of [
    join(unsaved, "draft.txt"),
    ...["done", "unsaved", "settings"].flatMap((name) =>
      ["HEAD", "logs/HEAD"].map((part) => join(main, ".git/worktrees", name, part)),
    ),
  ])
    utimesSync(file, old, old);
  const tidy = (...args) =>
    execFileSync(process.execPath, [resolve("scripts/repo-tidy.mjs"), ...args], {
      cwd: main,
      env,
      encoding: "utf8",
    });
  tidy();
  assert.ok(existsSync(join(done, "node_modules")), "a plain run changes nothing");
  tidy("--apply");
  assert.ok(!existsSync(done), "a finished copy is removed");
  assert.ok(existsSync(join(unsaved, "draft.txt")), "unsaved work is never touched");
  assert.ok(!existsSync(join(unsaved, "node_modules")), "an idle copy loses its packages");
  assert.ok(existsSync(join(settings, ".env.local")), "a copy with its own settings stays");
  assert.match(git(main, "branch").toString(), /done/, "the branch stays");
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log("Repository tidy rules passed.");
