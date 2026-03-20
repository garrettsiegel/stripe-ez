import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

const repoRoot = resolve(import.meta.dirname, '../..');
const releasePrepScript = join(repoRoot, 'scripts/release-prep.mjs');
const verifyReleaseScript = join(repoRoot, 'scripts/verify-release.mjs');

const tempDirs: string[] = [];

function createFixtureRepo(changelogBody: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'stripe-ez-release-test-'));
  tempDirs.push(dir);

  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'stripe-ez', version: '1.0.9' }, null, 2) + '\n',
    'utf8'
  );

  writeFileSync(join(dir, 'CHANGELOG.md'), changelogBody, 'utf8');

  return dir;
}

function runNodeScript(scriptPath: string, args: string[], root: string) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      STRIPE_EZ_RELEASE_ROOT: root,
    },
  });
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('release scripts', () => {
  it('release-prep dry-run reports changes without mutating files', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    const beforePackage = readFileSync(join(root, 'package.json'), 'utf8');
    const beforeChangelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

    const result = runNodeScript(
      releasePrepScript,
      ['1.1.0', '--dry-run', '--date', '2026-03-19'],
      root
    );

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Dry run successful for release 1.1.0');

    const afterPackage = readFileSync(join(root, 'package.json'), 'utf8');
    const afterChangelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

    expect(afterPackage).toBe(beforePackage);
    expect(afterChangelog).toBe(beforeChangelog);
  });

  it('release-prep writes package/changelog on non-dry-run', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    const result = runNodeScript(releasePrepScript, ['1.1.0', '--date', '2026-03-19'], root);

    expect(result.status).toBe(0);

    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      version: string;
    };
    const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

    expect(pkg.version).toBe('1.1.0');
    expect(changelog).toContain('## [1.1.0] - 2026-03-19');
    expect(changelog).toContain('## [Unreleased]');
  });

  it('release-prep fails on invalid --date values', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    const result = runNodeScript(releasePrepScript, ['1.1.0', '--date', '2026-02-30'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Invalid date: 2026-02-30');
  });

  it('release-prep fails on unknown options', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    const result = runNodeScript(releasePrepScript, ['1.1.0', '--unknown'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Unknown option: --unknown');
  });

  it('release-prep fails when --date has no value', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    const result = runNodeScript(releasePrepScript, ['1.1.0', '--date'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Missing value for --date. Expected YYYY-MM-DD.');
  });

  it('release-verify passes when tag, package version, and changelog match', () => {
    const root = createFixtureRepo(
      `# Changelog\n\n## [Unreleased]\n\n## [1.1.0] - 2026-03-19\n\n### Added\n\n- Released\n`
    );

    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({ name: 'stripe-ez', version: '1.1.0' }, null, 2) + '\n',
      'utf8'
    );

    const result = runNodeScript(verifyReleaseScript, ['v1.1.0'], root);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Release verification passed for v1.1.0.');
  });

  it('release-verify fails when changelog version section is missing', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n### Added\n\n- New thing\n`);

    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({ name: 'stripe-ez', version: '1.1.0' }, null, 2) + '\n',
      'utf8'
    );

    const result = runNodeScript(verifyReleaseScript, ['v1.1.0'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('CHANGELOG.md is missing a section heading for version 1.1.0');
  });

  it('release-verify fails when package version does not match tag', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n\n## [1.1.0] - 2026-03-19\n`);

    const result = runNodeScript(verifyReleaseScript, ['v1.1.0'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'Version mismatch: tag is 1.1.0, but package.json version is 1.0.9.'
    );
  });

  it('release-verify fails on invalid tag format', () => {
    const root = createFixtureRepo(`# Changelog\n\n## [Unreleased]\n`);

    const result = runNodeScript(verifyReleaseScript, ['release-1.1.0'], root);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'Invalid tag format: release-1.1.0. Expected v<semver> or <semver>.'
    );
  });
});
