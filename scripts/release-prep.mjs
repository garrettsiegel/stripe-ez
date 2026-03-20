#!/usr/bin/env node

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

function getRepoRoot() {
  return process.env.STRIPE_EZ_RELEASE_ROOT
    ? resolve(process.env.STRIPE_EZ_RELEASE_ROOT)
    : resolve(import.meta.dirname, "..");
}

function printUsage() {
  console.log("Usage: npm run release:prep -- <version> [--dry-run] [--date YYYY-MM-DD]");
  console.log("Example: npm run release:prep -- 1.1.0");
  console.log("Example: npm run release:prep -- 1.1.0 --dry-run");
}

function isValidSemver(version) {
  return /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(version);
}

function getTodayLocalIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }

  return parsed.toISOString().slice(0, 10) === value;
}

function parseArgs(args) {
  const options = {
    dryRun: false,
    date: getTodayLocalIsoDate(),
    version: undefined,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    if (arg === "--date") {
      const next = args[i + 1];
      if (!next) {
        throw new Error("Missing value for --date. Expected YYYY-MM-DD.");
      }
      options.date = next;
      i += 1;
      continue;
    }

    if (arg.startsWith("--date=")) {
      options.date = arg.slice("--date=".length);
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }

    if (options.version) {
      throw new Error(`Unexpected argument: ${arg}`);
    }

    options.version = arg;
  }

  return options;
}

function bumpPackageVersion(packageJsonPath, version, dryRun) {
  const packageJsonRaw = readFileSync(packageJsonPath, "utf8");
  const packageJson = JSON.parse(packageJsonRaw);

  if (packageJson.version === version) {
    throw new Error(`package.json is already at version ${version}`);
  }

  const previousVersion = packageJson.version;
  packageJson.version = version;

  if (!dryRun) {
    writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");
  }

  return { previousVersion, nextVersion: version };
}

function updateChangelog(changelogPath, version, releaseDate, dryRun) {
  const changelogRaw = readFileSync(changelogPath, "utf8");

  if (changelogRaw.includes(`## [${version}]`)) {
    throw new Error(`CHANGELOG.md already contains section for ${version}`);
  }

  const unreleasedMatch = /^## \[Unreleased\]\s*$/m.exec(changelogRaw);
  if (!unreleasedMatch || unreleasedMatch.index === undefined) {
    throw new Error("Could not find '## [Unreleased]' section in CHANGELOG.md");
  }

  const unreleasedHeaderStart = unreleasedMatch.index;
  const unreleasedHeaderEnd = unreleasedHeaderStart + unreleasedMatch[0].length;

  const nextSectionRegex = /^## \[/gm;
  nextSectionRegex.lastIndex = unreleasedHeaderEnd;
  const nextSectionMatch = nextSectionRegex.exec(changelogRaw);

  const unreleasedBodyStart = unreleasedHeaderEnd;
  const unreleasedBodyEnd = nextSectionMatch ? nextSectionMatch.index : changelogRaw.length;
  const unreleasedBody = changelogRaw.slice(unreleasedBodyStart, unreleasedBodyEnd).trim();

  if (!unreleasedBody) {
    throw new Error("Unreleased section is empty. Nothing to release.");
  }

  const releasedHeader = `## [${version}] - ${releaseDate}`;

  const beforeUnreleasedBody = changelogRaw.slice(0, unreleasedBodyStart);
  const afterUnreleasedBody = changelogRaw.slice(unreleasedBodyEnd).replace(/^\n+/, "\n");

  const updatedChangelog = [
    beforeUnreleasedBody.trimEnd(),
    "",
    releasedHeader,
    "",
    unreleasedBody,
    "",
    afterUnreleasedBody.trimStart(),
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");

  if (!dryRun) {
    writeFileSync(changelogPath, updatedChangelog, "utf8");
  }

  return { releasedHeader };
}

function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    printUsage();
    return;
  }

  let options;
  try {
    options = parseArgs(args);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    printUsage();
    process.exitCode = 1;
    return;
  }

  const { version, date, dryRun } = options;

  if (!version) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  if (!isValidSemver(version)) {
    console.error(`Invalid version: ${version}`);
    console.error("Expected semver like 1.2.3 or 1.2.3-beta.1");
    process.exitCode = 1;
    return;
  }

  if (!isValidIsoDate(date)) {
    console.error(`Invalid date: ${date}`);
    console.error("Expected date in YYYY-MM-DD format.");
    process.exitCode = 1;
    return;
  }

  const repoRoot = getRepoRoot();
  const packageJsonPath = resolve(repoRoot, "package.json");
  const changelogPath = resolve(repoRoot, "CHANGELOG.md");

  const versionChange = bumpPackageVersion(packageJsonPath, version, dryRun);
  const changelogChange = updateChangelog(changelogPath, version, date, dryRun);

  if (dryRun) {
    console.log(`Dry run successful for release ${version}`);
    console.log(`package.json: ${versionChange.previousVersion} -> ${versionChange.nextVersion}`);
    console.log(`CHANGELOG.md: would add section ${changelogChange.releasedHeader}`);
    return;
  }

  console.log(`Prepared release ${version}`);
  console.log("Next steps:");
  console.log("1. Review package.json and CHANGELOG.md");
  console.log("2. Run npm run check:all");
  console.log("3. Commit changes and create tag: git tag v<version>");
  console.log("4. Push commit and tag");
}

main();
