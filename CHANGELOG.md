# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project follows Semantic Versioning.

Release process note:

- Keep ongoing changes in `Unreleased`.
- At release time, create a dated or versioned section and move finalized entries from `Unreleased`.
- Keep entries focused on user-visible impact.

## [Unreleased]

## [1.1.2] - 2026-03-19

### Changed

- Simplified README to an npx-first quickstart with clearer, beginner-friendly CLI usage instructions.

## [1.1.1] - 2026-03-19

### Fixed

- Hardened generated Vanilla and Raw snippets by JSON-escaping embedded price IDs to avoid unsafe literal interpolation edge cases.

### Changed

- README is now CLI-focused and no longer includes website setup/test instructions.

## [1.1.0] - 2026-03-19

### Added

- CI workflow split into dedicated CLI, website, and security jobs.
- Website test automation with Vitest and Testing Library.
- Website accessibility regression test coverage using axe checks.
- Structured GitHub issue templates for bugs, feature requests, and questions.
- Contributor guide with required pre-PR validation checks.
- Website SEO crawl and discovery assets (robots.txt, sitemap.xml, structured data).

### Changed

- Website CI now runs tests before typecheck/build/doctor.
- Root guidance files expanded to reflect CLI + website dual-surface development.
