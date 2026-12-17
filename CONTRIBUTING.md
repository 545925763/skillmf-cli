# Contributing to skillmf-cli

Thanks for helping improve `skillmf-cli`.

## Hard constraints

- **Zero runtime dependencies.** Only Node.js built-ins may be used in `bin/` and `lib/`. This is a supply-chain guarantee, not a preference — please do not add an npm dependency.
- **Node.js >= 18.**
- **No secrets in the repo.** Tokens, credentials and internal paths must never be committed.

## Development

```bash
git clone https://github.com/545925763/skillmf-cli.git
cd skillmf-cli
npm test
```

The test suite uses `node:test` and runs with no install step.

## Adding a new agent

Each supported agent needs a directory resolver in `lib/agents.js`, backed by the agent's official documentation. Add a matching case to `test/cli.test.js` — the suite asserts that every registered agent resolves a path and that the well-known paths match the official docs.

## Pull requests

1. Run `npm test` before opening.
2. Keep the diff focused; unrelated refactors make review harder.
3. Describe the user-visible behavior change in the PR body.

## Release

Releases are cut from `main`. Bump `version` in `package.json`, tag with `v<version>`, and push the tag — the publish workflow runs `npm publish --access public --provenance` on version tags.
