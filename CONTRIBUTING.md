# Contributing to stripe-ez

Thanks for helping improve stripe-ez.

## Scope

This repository contains:

- The TypeScript CLI package in src/
- The React + Vite website in website/

## Development Setup

1. Install root dependencies:

```bash
npm install
```

2. Install website dependencies:

```bash
npm install --prefix website
```

## Recommended Workflow

1. Create a focused branch from main.
2. Keep command handlers thin and push logic into flows/services.
3. Add or update tests for every behavioral change.
4. Run all required checks before opening a PR.

## Required Checks Before PR

Run from repository root:

```bash
npm run check:all
```

Equivalent expanded commands:

```bash
npm run typecheck
npm test
npm run --prefix website test
npm run --prefix website typecheck
npm run --prefix website build
npm run --prefix website doctor
```

## Testing Guidance

- CLI command changes: update tests in tests/commands/
- Flow updates: update tests in tests/flows/
- Stripe API wrapper changes: update tests in tests/stripe/
- Generator output changes: update tests in tests/generators/
- Config/schema changes: update tests in tests/config/
- Website UI behavior: add tests in website/src/components/__tests__/

Prefer deterministic tests by mocking prompts, Stripe calls, and filesystem operations.

## Pull Request Guidelines

- Keep PRs focused on one objective.
- Include a brief summary of user-visible impact.
- Note any breaking changes clearly.
- Link related issues when applicable.

## Release Notes Expectations

- Use `npm run release:prep -- <version>` when preparing a release to update version + changelog heading together.
- Optionally run `npm run release:prep -- <version> --dry-run` first for a no-write validation pass.
- Run `npm run release:verify -- v<version>` before tagging to confirm tag/package/changelog consistency.
- Add user-visible changes to `CHANGELOG.md` under `Unreleased`.
- Keep entries short and action-oriented.
- If your PR is release-critical, call that out explicitly in the PR summary.

## Security

Do not commit API keys, generated .env files, or private local config artifacts.

For vulnerability reporting, see SECURITY.md.
