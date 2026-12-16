# Contributing

## Setup

```bash
pnpm install
pnpm exec playwright install --with-deps chromium
```

## Scripts

| Script              | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `pnpm test`         | Unit tests (Vitest + jsdom)                                     |
| `pnpm test:stories` | Browser tests via Storybook's Vitest plugin (requires Chromium) |
| `pnpm storybook`    | Start Storybook dev server on port 6006                         |
| `pnpm build`        | Build the library to `dist/`                                    |
| `pnpm typecheck`    | TypeScript type checking                                        |
| `pnpm lint`         | ESLint                                                          |
| `pnpm format`       | Prettier (write)                                                |
| `pnpm verify`       | Full check: typecheck, lint, format, tests, build, publint      |

## Releasing

Releases use [Changesets](https://github.com/changesets/changesets).

1. Add a changeset describing your change:
   ```bash
   pnpm changeset
   ```
2. Open a pull request. The CI workflow runs `pnpm verify`.
3. When the PR merges, the release workflow opens a "Version Packages" pull request that bumps the version and updates `CHANGELOG.md`.
4. Merging the "Version Packages" PR publishes to npm automatically.

## Code of conduct

Taking part in this project means following the [code of conduct](CODE_OF_CONDUCT.md).
