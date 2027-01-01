# Contributing to Somen

Thanks for helping improve Somen. Before starting a large change, open an issue to discuss the use case and scope.

## Local setup

Use Node.js `24.22.1` and pnpm `12.30.1`. The versions are recorded in `.node-version` and `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by `pnpm dev` to preview the [static HTML demo](examples/demo/index.html). The command builds the core once and starts Vite+. After editing `packages/core/src`, run `pnpm build` again and reload the page.

Keep framework-independent code in `packages/core` and the demo in `examples/demo`. Use `pnpm code:format` to format changes. Add or update documentation when changing the public API.

Before opening a pull request, run:

```sh
pnpm code:check
pnpm test
pnpm unused:check
pnpm docs:check
pnpm test:automation
```

Run the Chromium tests for the demo and the core separately. Install the browser once before the first run:

```sh
pnpm exec playwright install chromium
pnpm test:browser
```

CI runs this test as well. Git hooks keep their existing checks and do not launch a browser.

## Releases

Include a [changeset](.changeset/README.md) in PRs that change how people use `somenflow`. Run `pnpm changeset` to create one. Tests, documentation, development-only dependencies and demo-only changes do not need one.

Merging changesets into `main` updates the release PR. Review its version and changelog before merging. After CI and CodeQL pass on the release commit, the [Release workflow](.github/workflows/release.yml) creates the tag, publishes through npm Trusted Publishing and creates a GitHub Release. Regular 0.x releases update npm’s `latest` tag and GitHub’s Latest release. See the [release guide](.github/releasing.md) for verification and retries.
