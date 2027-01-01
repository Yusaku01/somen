# Changesets for somenflow

Add a changeset to the same PR as a change to the published component, CLI, runtime dependencies or package interface. Run `pnpm changeset` and select `somenflow`, or create a new file such as `.changeset/validate-groups.md`:

```md
---
"somenflow": minor
---

Adds a group count to the output of `somen validate` for grouped diagrams.
```

Use `patch` for a fix and `minor` for a feature. Write the note in English and explain what users can do after upgrading. Discuss breaking changes with a maintainer first and include migration steps. Moving to 1.0 requires a separate decision.

Tests, documentation, CI, development tools and the static demo alone need no changeset. If a source change has no effect on users, explain why in the PR and ask a maintainer to apply `no-changeset`. This label only waives the requirement for a new note.

## Release pull request

On `main`, pending notes update a single `ci: release` PR. Review the version and `packages/core/CHANGELOG.md` together. Changesets removes the consumed notes in that PR.

Merging the release PR starts the normal checks. After CI and CodeQL pass, the [release workflow](../.github/workflows/release.yml) publishes regular 0.x versions to npm with the `latest` tag and marks the GitHub release as Latest. See the [maintainer guide](../.github/releasing.md) for retries and publication checks.
