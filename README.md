# DS Documentation Workflow

**English** · [Español](README.es.md)

A multi-agent workflow for [Claude Code](https://claude.com/claude-code) that documents a design system twice: once for the people who design and build with it, and once for the AI agents that build UI with it. It reads your component code, and Figma, Storybook, tokens or existing docs when you have them, runs a line of specialist agents over each component, and checks every page against quality gates and a deterministic validator before it publishes. Every claim carries its evidence level.

[![The documentation line: every machine is an agent, grouped by layer from intake to dispatch](preview.png)](media/ds-documentation-workflow.mp4)

▶ **The video, under a minute** (the explainer is in Spanish). A Button runs the whole line, then a Tooltip with a Figma source is stopped at the quality gate: [`media/ds-documentation-workflow.mp4`](media/ds-documentation-workflow.mp4). To run it yourself, open [`site/index.html`](site/index.html) in a browser. It is a single self-contained file.

![A Button travels the line: intake, usage layer, technical layer, examples and neighbors, the machine contract, quality control and dispatch](media/workflow.gif)

---

## Contents

- [What you get](#what-you-get)
- [A tour](#a-tour)
- [Quickstart](#quickstart)
- [Document one component](#document-one-component)
- [Point it at your own design system](#point-it-at-your-own-design-system)
- [Profiles](#profiles)
- [What's in this repo](#whats-in-this-repo)
- [Known limitations](#known-limitations)
- [Lessons from real runs](#lessons-from-real-runs)
- [For agents](#for-agents)
- [Credits and license](#credits-and-license)

## What you get

| File | For | What it holds |
| --- | --- | --- |
| `components/<name>/index.md` | Designers and developers | The technical layer (anatomy, variants, states, tokens, code API, accessibility) and the usage layer (when to use, when not to use, decision guidance, Do/Don't pairs with rationale). Each claim ends with an evidence label such as `[observed · code]`. |
| `components/<name>/usage.yml` | AI agents and tools that build UI with the design system | A queryable contract that mirrors the usage layer: selection criteria, alternatives, variants, machine-checkable rules, content rules, composition and props guidance. Its shape is `schemas/usage-contract.schema.yml`. |
| `_meta/agents-guide.md` | AI agents | How to read the contracts, with the components grouped by archetype and the rules that cross components. |
| `_meta/index.md` | Everyone | Navigation by category that links every page and contract. |
| `_meta/audit.yml` | Maintainers | The repo-wide audit, including the output of `scripts/validate-output.mjs`. |
| `_meta/run-manifest.yml` | The next run | Status and hashes per component, so `/ds-batch` regenerates only what changed. |

The `code-only` profile writes `index.md` without `usage.yml`.

## A tour

Frames from the [explainer](site/index.html). The data comes from a real 71-component run on a private React design system, with the package name anonymized.

### A station, its work order and the log

![The quality gate station selected: what it checks, the request the orchestrator received, and the log of finished stations](media/01-station.png)

Select a machine to see which agent it is, what it reads, what it adds and which evidence labels it may write. The work order is the request the orchestrator receives, and the log records each station as it finishes.

### The gate stops what does not pass

<img src="media/02-gate-log.png" alt="The log: the quality gate rejects the piece because dos_donts_minimum fails, and the component is blocked with its draft kept in .staging" width="300">

The gate checks the profile's blockers. The structural ones (schema, rule ids, required sections, the package name) are checked by `scripts/validate-output.mjs`, with no LLM involved. When one fails, nothing is published: the draft stays in `output/.staging/` for review and the component is reported `blocked`. Turn on *Forzar fallo en el gate* in the explainer to watch it.

### What comes out

![Button's index.md with the layer that wrote each section, next to its usage.yml contract](media/03-outputs.png)

Each section of `index.md` shows which layer of the line wrote it, and `usage.yml` carries the machine rules, trimmed here to the first two.

### The whole repository

![The batch plant: the pre-pass, four lanes of components, the global passes and the run manifest, with the numbers of the real run](media/04-batch.png)

`/ds-batch` runs a deterministic pre-pass, then one `ds-doc-orchestrator` subagent per component, four at a time by default, then the global passes in order (related components, the agents guide, the repo-wide audit and the index). It closes with the run manifest that lets the next run skip what did not change.

## Quickstart

The default config points at `fixtures/sample-ds`, a minimal design system with a Button and a Tooltip, so the workflow runs without any setup of your own.

**Needs:** Node.js 18 or later and [Claude Code](https://claude.com/claude-code).

1. Run the deterministic pre-pass. It reads the sample components with `react-docgen-typescript` and needs no LLM.

   ```bash
   git clone https://github.com/johanvillalbab/ds-documentation-workflow.git
   cd ds-documentation-workflow/scripts && npm install && npm run all
   ```

   This writes `.cache/extracted/Button.json`, `.cache/extracted/Tooltip.json` and `.cache/inventory.yml`. `/ds-batch` runs this step itself, so running it first is optional. It lets you inspect the pre-pass output on its own.

2. Start Claude Code in the repository root, so it loads `.claude/`, and run the batch command.

   ```text
   /ds-batch
   ```

   The command accepts `--config <path>` for another batch config, `--force-regen` to ignore the hash cache, and `--only <ComponentA,ComponentB>` to regenerate a subset, for example `/ds-batch --only Button`. The main session runs the batch itself. It dispatches one `ds-doc-orchestrator` subagent per component, up to `concurrency` in parallel, runs the global passes and writes the result to `output/`. Each component is drafted in `output/.staging/components/<name>/`, checked with `scripts/validate-output.mjs`, and moved to `output/components/<name>/` only when the check passes.

3. Read the result and validate it.

   ```text
   output/components/button/index.md
   output/components/button/usage.yml
   output/_meta/index.md
   output/_meta/agents-guide.md
   output/_meta/audit.yml
   output/_meta/run-manifest.yml
   ```

   ```bash
   node scripts/validate-output.mjs --out output
   ```

   The validator checks every `usage.yml` and `index.md` without an LLM and exits with a non-zero code when it finds blockers. A component that fails its check is reported `blocked`, keeps its previous output and leaves its draft in `output/.staging/components/<name>/` for review.

## Document one component

To document one component or one foundation instead of a whole repository, ask Claude Code to use the `ds-doc-orchestrator` agent and give it a request. This one documents the sample Tooltip.

```yaml
request:
  doc_type: component
  name: Tooltip
  language: en
  sources:
    code:
      - label: extracted-api
        type: extracted-json
        locator: .cache/extracted/Tooltip.json
      - label: source
        type: repo
        locator: fixtures/sample-ds/packages/react/src/tooltip/tooltip.tsx
    usage_training:
      - label: usage-standard
        locator: training/usage-layer-patterns.md
      - label: archetype-map
        locator: training/usage-playbooks/archetype-map.yml
      - label: playbooks
        locator: training/usage-playbooks/
  output:
    format: markdown
    path: output/components/tooltip/index.md
    sidecar: output/components/tooltip/usage.yml
  config:
    glossary_path: config/glossary.yml
    quality_gates_path: config/quality-gates.yml
    profile: code-plus-patterns
```

Claude Code runs the agent as a subagent, so its specialist steps run `inline` in its own context. To have each specialist run as its own subagent (`dispatched`), ask the main session to act as the orchestrator and follow `agents/ds-doc-orchestrator.md` with the same request.

The full request contract is in [docs/orchestrator.md](docs/orchestrator.md).

## Point it at your own design system

Edit `config/batch.config.yml`.

```yaml
ds_repo_path: ../my-design-system
component_globs:
  - packages/react/src/**/*.tsx
profile: code-plus-patterns
language: en
```

- `ds_repo_path` is the folder of your design system. A relative path resolves against the root of this repository, and an absolute path works too.
- `component_globs` select one source file per component, relative to `ds_repo_path`. `exclude_patterns` removes tests, stories and mocks. `tsconfig_path` is optional.
- `profile` picks the quality gates (see below), `language` is `en` or `es`, and `concurrency` caps how many components run in parallel.
- `output_dir` and `cache_dir` default to `./output` and `./.cache`. Git ignores both.

The extractor records each component's package from the nearest `package.json` that has a `name`, so keep one inside `ds_repo_path`. A component with no package gets `needs_validation` instead of a guessed name.

Run `/ds-batch` again after each change. A component is regenerated only when its extracted data (API, description or package), the usage standard or its playbook changed. `--force-regen` regenerates everything.

## Profiles

A profile decides which quality gates relax and where the technical facts come from. Set it with `profile` in `config/batch.config.yml` or `config.profile` in a request.

| Profile | Use it when | Technical source | Usage layer | Code pre-pass |
| --- | --- | --- | --- | --- |
| `code-only` | Only component code is available. It is also the automatic fallback when the training files are missing. | Extracted from the code | Scaffolding. Blockers that need design context or playbooks drop to warnings, gaps carry `needs_validation` markers, and no `usage.yml` is written. | Runs |
| `code-plus-patterns` (default) | You have the code and the training files under `training/`. | Extracted from the code | Complete and required. Written at `recommended` (pattern-derived) from the playbooks, with a valid `usage.yml` and at least three Do/Don't pairs. Only product intent stays `needs_validation`. | Runs |
| `contract-plus-patterns` | The design system has no product code. | An approved component contract (props, variants, states) plus design snapshots. The contract and approved team decisions count as `observed`. | Same as `code-plus-patterns`. | Does not run. Use `ds-doc-orchestrator` once per component. |

The profile files are in `config/profiles/`.

Under `contract-plus-patterns` the request carries the contract in `sources.contract` and approved team decisions in `sources.decisions`. The package comes from the contract. If the contract declares none, it is `needs_validation` and is never inferred. [docs/orchestrator.md](docs/orchestrator.md#ejemplo-bajo-contract-plus-patterns) has an example request.

## What's in this repo

```
.claude/agents/ds-doc-orchestrator.md   the per-component agent
.claude/commands/ds-batch.md            the /ds-batch command
agents/                                 one specification per agent, plus the batch spec the main session follows
config/                                 batch config, quality gates, evidence model, glossary and profiles
schemas/                                output contracts for components, foundations, Figma extracts and usage.yml
training/usage-layer-patterns.md        the writing standard for the usage layer
training/usage-playbooks/               one playbook per archetype, plus archetype-map.yml
training/foundation-page-patterns.md    content patterns for foundation pages
scripts/                                the pre-pass (extract-code.mjs, build-inventory.mjs) and validate-output.mjs
fixtures/                               test cases for the component, foundation and Figma flows, and sample-ds/
docs/                                   workflow, diagrams, orchestrator contract, typologies, style guide, testing
site/index.html                         the visual explainer
media/                                  the video, the GIF and the tour frames
```

| Doc | What it covers |
| --- | --- |
| [docs/workflow.md](docs/workflow.md) | Agent flow, profiles, quality gates and batch phases. |
| [docs/workflow-diagram.md](docs/workflow-diagram.md) | ASCII diagrams of the training layer, the per-component flow, the batch phases and the output tree. |
| [docs/orchestrator.md](docs/orchestrator.md) | Orchestrator contract. Request shape, evidence rules, conflict resolution and result shape. |
| [docs/documentation-typologies.md](docs/documentation-typologies.md) | Component and foundation documentation types. |
| [docs/content-style-guide.md](docs/content-style-guide.md) | Editorial rules and page structure. |
| [docs/testing.md](docs/testing.md) | Manual test procedure and fixtures. |

The workflow also creates `.cache/` and `output/`. Git ignores both.

## Known limitations

- Claims marked `needs_validation` need a human. They cover runtime behavior, accessibility testing, brand-specific variant meaning, product-flow guidance and token bindings. Usage guidance marked `pattern-derived` follows the internal playbooks and needs ratification by your design team before you treat it as policy.
- Reading Figma live requires a Figma MCP server connected to Claude Code. Without one, pass an exported `snapshot` JSON of variables or inventory. With no design source at all, the Figma extractor is skipped.
- When two source files derive the same component name, the pre-pass keeps the first by path order and marks the other as `name-collision` in `.cache/extracted-index.json`. Pick the right file with `exclude_patterns`.
- In Claude Code the specialists of each component run `inline` inside the component's subagent, so the parallelism is per component, not per specialist.
- The code pre-pass reads React and TypeScript components only. A design system in another stack, or one with no product code, needs the `contract-plus-patterns` profile.
- The fixtures cover the technical layer. Their `expected` files have no decision guidance, no Do/Don't pairs and no `usage.yml`, and the fixtures are checked by hand. `scripts/validate-output.mjs` is the check for a full output.
- The package check in `scripts/validate-output.mjs` reads the static `import` lines in the Code section of each `index.md`. If that section shows the component's own source and the source imports the component's name from a third-party package, the line is flagged as a package mismatch.
- The process docs in `docs/` are in Spanish, except `docs/workflow-diagram.md`. `agents/`, `schemas/`, `config/` and `.claude/` are in English. `training/` is in English except `training/foundation-page-patterns.md`, which is in Spanish. `site/index.html` is in Spanish. Generated documentation follows the `language` setting, English by default.

## Lessons from real runs

- **Self-reported audits pass things they should not.** In a real 71-component run, 56 of the 71 `usage.yml` contracts cited a package that does not exist, with seven different package names across the run, and the audit the agents reported themselves still passed. That is why the pre-pass records each component's real package, the `code_package_unverified` gate exists, and `scripts/validate-output.mjs` checks the output without an LLM.
- **Not every design system has code.** A design system with no product code had to be documented from an approved component contract and the team's decisions. That became the `contract-plus-patterns` profile.
- **Design sources are not always live.** Without a Figma connection, an exported snapshot of variables or inventory was enough, so the Figma extractor accepts a `snapshot` source.

## For agents

If someone asks you to run this workflow: read [docs/workflow.md](docs/workflow.md) and `.claude/commands/ds-batch.md` first. Run the pre-pass (`cd scripts && npm install && npm run all`) and show them the inventory before the batch. Never point `ds_repo_path` at a repository without their yes. Treat every `needs_validation` claim as a question for their design team, not as policy. After a run, `node scripts/validate-output.mjs --out output` must exit 0 before you call the documentation done.

## Credits and license

- Workflow, agents and playbooks by [Sho](https://github.com/johanvillalbab).
- The pre-pass reads components with [react-docgen-typescript](https://github.com/styleguidist/react-docgen-typescript) and [react-docgen](https://github.com/reactjs/react-docgen) (MIT).
- The explainer embeds the D-DIN typeface by Datto Inc., under the SIL Open Font License 1.1.

The code, agent definitions, schemas, config and fixtures are MIT, see [LICENSE](LICENSE). The written content in `docs/`, `training/`, `site/` and `media/` is CC BY 4.0, see [LICENSE-CONTENT](LICENSE-CONTENT).
