# Development

See the repository [AGENTS.md](../../../AGENTS.md) for the current contribution rules and required validation.

## Setup

Prime Agent requires Node.js 22.8.0 or newer.

```bash
git clone https://github.com/j-token/prime-agent.git
cd prime-agent
npm ci
```

This fork tracks [PrimeIntellect-ai/prime-agent](https://github.com/PrimeIntellect-ai/prime-agent). Keep it as a second remote to pull upstream work:

```bash
git remote add upstream https://github.com/PrimeIntellect-ai/prime-agent.git
git fetch upstream
```

Run from source:

```bash
/path/to/prime-agent/prime-agent.sh
```

The script can be called from any directory and preserves the caller's working directory. Use that behavior to run a source checkout against a separate test project.

On Windows, run the built bundle instead of the bash launcher:

```powershell
npm run build
node packages\coding-agent\dist\bundle\cli.js
```

## Local Release Install

`npm install -g packages/coding-agent` resolves `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, and
`@earendil-works/pi-agent-core` from the public registry, so local changes to those packages are lost.
Build release tarballs instead when the global `prime-agent` command should contain local changes. Pass
the absolute path of the release directory as a `file:` base URL so the rewritten internal dependency
URLs resolve without a release host:

```bash
npm run build
node scripts/pack-prime-agent-release.mjs --base-url "file:///$(pwd)/packages/coding-agent/release"
npm install -g packages/coding-agent/release/artifacts/prime-agent-<version>.tgz
```

```powershell
npm run build
node scripts/pack-prime-agent-release.mjs --base-url "file:///$($PWD.Path -replace '\\','/')/packages/coding-agent/release"
npm install -g packages\coding-agent\release\artifacts\prime-agent-<version>.tgz
```

A `file:` base URL also mirrors the tarballs into `packages/coding-agent/release/releases/v<version>/`,
which is the layout the rewritten dependency URLs expect. Keep that directory until the install
finishes. Shut down running agents first (`prime-agent shutdown`); Windows fails the reinstall with
`EBUSY` while the old binary is in use.

## Product and Source Names

Prime Agent is the product, public CLI, release artifact, and repository name. The monorepo still retains inherited `@earendil-works/pi-*` npm workspace names, a source-package `pi` bin entry, the `pi` package manifest key, and some `PI_*` compatibility environment variables. These names are source and compatibility details, not a signal that contributors should install or develop against pi-mono.

Public releases are currently versioned tarball artifacts installed by the stable and beta installer scripts. `scripts/pack-prime-agent-release.mjs` rewrites the coding-agent package name, executable, config metadata, and internal dependency URLs for that distribution. Do not document the inherited npm workspace package as the public Prime Agent install path.

## Local Configuration

User configuration lives under `~/.prime/agent/`. Project-local settings, prompts, themes, extensions, skills, and system-prompt files live under `.prime/agent/` in the project root. Override the user config directory with `PRIME_AGENT_CODING_AGENT_DIR` and the session directory with `PRIME_AGENT_SESSION_DIR`.

Use an isolated config directory when manually exercising daemon behavior so development sessions do not collide with normal sessions:

```bash
PRIME_AGENT_CODING_AGENT_DIR=/tmp/prime-agent-dev /path/to/prime-agent/prime-agent.sh
```

## Daemon Protocol Changes

Classify every daemon command, event, or response-shape change as backward-compatible, capability-gated, or incompatible. Optional behavior must be negotiated and degrade locally. Follow the protocol-version, schema-revision, compatibility-map, and cross-version test requirements in the root `AGENTS.md` before changing the wire contract.

## Package Asset Resolution

Prime Agent runs from source, Node.js package output, and standalone release artifacts. Always use `src/config.ts` helpers for package assets:

```typescript
import { getPackageDir, getThemeDir } from "./config.js";
```

Do not resolve packaged assets directly from `__dirname`.

## Debugging

The hidden `/debug` command writes `~/.prime/agent/prime-agent-debug.log` with rendered TUI lines, their visible widths, and the current agent messages. Daemon, worker, client, and provider diagnostic logs live under `~/.prime/agent/logs/`.

Useful service commands:

```bash
prime-agent status
prime-agent doctor
prime-agent doctor --fix
prime-agent shutdown
```

## Validation

After code changes, run the repository check from the root:

```bash
npm run check
```

This performs formatting, linting, type checking, installer rendering checks, and the browser smoke check. It does not run the test suite.

Run focused tests from the package root. For example:

```bash
cd packages/coding-agent
npx tsx ../../node_modules/vitest/dist/cli.js --run test/specific.test.ts
```

If you create or modify a test file, run that file and iterate until it passes. Coding-agent suite regressions belong under `test/suite/regressions/` and use the suite harness and faux provider rather than live provider credentials.
