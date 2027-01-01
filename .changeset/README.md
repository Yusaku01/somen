# Changesets for somenflow

Add a changeset to the same PR as a change to the published component, CLI, runtime dependencies or package interface. Run `pnpm changeset` and select `somenflow`, or create a new file such as `.changeset/validate-groups.md`:

```md
---
"somenflow": minor
---

Adds a group count to the output of `somen validate` for grouped diagrams.
```

Use `patch` for a fix and `minor` for a feature. Write the note in English and explain what users can do after upgrading. Discuss breaking changes with a maintainer first and include migration steps. Do not use `major` or exit alpha without a separate decision.

Tests, documentation, CI, development tools and the private Astro demo alone need no changeset. If a source change has no effect on users, explain why in the PR and ask a maintainer to apply `no-changeset`. This label only waives the requirement for a new note.

## Release pull request

On `main`, pending notes update a single `ci: release (alpha)` PR. Review the version and `packages/core/CHANGELOG.md` together. Changesets moves consumed notes into `.changeset/pre/` during alpha. Give every new note a distinct name and leave that archive intact.

Merging the release PR starts the normal checks. The [release workflow](../.github/workflows/release.yml) publishes to the npm `alpha` channel only after CI and CodeQL pass. See the [maintainer guide](../.github/releasing.md) for retries and publication checks.
