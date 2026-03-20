#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function getRepoRoot() {
  return process.env.STRIPE_EZ_RELEASE_ROOT
    ? resolve(process.env.STRIPE_EZ_RELEASE_ROOT)
    : resolve(import.meta.dirname, "..");
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function main() {
  const rawTag = process.argv[2];
  if (!rawTag) {
    fail("Usage: node ./scripts/verify-release.mjs <tag>");
    return;
  }

  const tag = rawTag.startsWith("v") ? rawTag.slice(1) : rawTag;
  const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
  if (!semverPattern.test(tag)) {
    fail(`Invalid tag format: ${rawTag}. Expected v<semver> or <semver>.`);
    return;
  }

  const repoRoot = getRepoRoot();
  const packageJsonPath = resolve(repoRoot, "package.json");
  const changelogPath = resolve(repoRoot, "CHANGELOG.md");

  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  const pkgVersion = packageJson.version;

  if (pkgVersion !== tag) {
    fail(
      `Version mismatch: tag is ${tag}, but package.json version is ${pkgVersion}.`
    );
    return;
  }

  const changelog = readFileSync(changelogPath, "utf8");
  const versionHeading = new RegExp(
    `^## \\[${tag.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\](?:\\s+-\\s+\\d{4}-\\d{2}-\\d{2})?$`,
    "m"
  );

  if (!versionHeading.test(changelog)) {
    fail(
      `CHANGELOG.md is missing a section heading for version ${tag} (for example: ## [${tag}] - YYYY-MM-DD).`
    );
    return;
  }

  console.log(`Release verification passed for v${tag}.`);
}

main();
