---
description: Generate documentation for every component in the configured design system repository. Reads config/batch.config.yml, runs the Node pre-pass, then runs the batch orchestration in this session and dispatches one ds-doc-orchestrator subagent per component.
allowed-tools: [Task, Bash, Read, Write, Edit, Glob, Grep]
argument-hint: "[--config <path>] [--force-regen] [--only <ComponentA,ComponentB>]"
---

# /ds-batch: batch documentation for an entire DS repo

You are the batch orchestrator of the design system documentation workflow.
Run the whole batch in this session, following the spec in
`agents/ds-doc-batch-orchestrator.md`. Do not hand the batch to a subagent.
Nesting subagents is not available everywhere. Claude Code caps the depth and
a setting can turn it off, and other runtimes forbid it. This workflow does
not rely on it. The main session drives the fan-out, and each
`ds-doc-orchestrator` subagent runs its specialists itself. Arguments passed
to this command: `$ARGUMENTS`

## Setup

1. Parse `$ARGUMENTS`:
   - `--config <path>`: alternative batch config (default
     `config/batch.config.yml`).
   - `--force-regen`: ignore the hash cache and regenerate every component.
   - `--only <ComponentA,ComponentB>`: regenerate only the named components
     (used for targeted re-runs of a subset).

2. Validate the config exists and `ds_repo_path` inside it points at a real
   folder. A relative `ds_repo_path` resolves against the repository root (the
   folder that contains `config/`), not the current directory.
   - If it resolves to `fixtures/sample-ds`, tell the user this is the bundled
     demonstration design system and continue.
   - If the path does not exist, stop. Name the resolved path and tell the
     user to set `ds_repo_path` in the config to the folder that holds their
     design system.

3. Read what the batch follows:
   - `agents/ds-doc-batch-orchestrator.md` for the phases, the request shape,
     the manifest row and the executable prompt.
   - `docs/workflow.md` § Batch for the canonical phase descriptions.
   - `docs/orchestrator.md` § Batch request for the input contract and
     § Profiles for how the active profile changes quality gates.
   - `config/batch.config.yml` (or the `--config` file) to resolve
     `ds_repo_path`, `output_dir`, `cache_dir`, `profile` and `concurrency`.
   - The profile file the config selects, for example
     `config/profiles/code-plus-patterns.yml`, to know which blockers
     downgrade to warnings, which are restored or hard, which scaffolding
     markers must appear, and which sidecar files each component ships. If
     the profile's `required_training_inputs` are missing, fall back to
     `code-only` and record the downgrade in the manifest.
   - Under `contract-plus-patterns` there is no code pre-pass and no
     inventory, so this command has nothing to fan out from. Stop and tell the
     user to run `ds-doc-orchestrator` once per component.

## Phase 0: pre-pass (deterministic, no LLM)

Ensure the pre-pass has run. If `<cache_dir>/inventory.yml` is missing, or
older than the batch config or any file in the configured `ds_repo_path` glob
set, run it via Bash:

```bash
cd scripts && npm install && npm run all
```

`npm run all` reads `config/batch.config.yml`. When `--config` names another
file, run from the repository root instead, after `npm install` in `scripts/`:

```bash
node scripts/extract-code.mjs --config <path> && \
  node scripts/build-inventory.mjs --config <path>
```

Report the counts of matched files and of the four extraction states: `ok`,
`no-component`, `failed` and `name-collision`. A `name-collision` has no JSON
of its own and is not in the inventory.

## Phase 1: one subagent per component, in parallel

For each `extraction_status: ok` entry in `<cache_dir>/inventory.yml` (limited
to the names in `--only` when given):

1. Compare three hashes with the row of this component in the previous
   `output/_meta/run-manifest.yml`. If `--force-regen` is not set and none of
   them changed, mark the row `skipped-unchanged`, carry over its previous
   output path and skip the dispatch. If any of them changed, regenerate.

   | Hash | Current value | Stored in the manifest row as |
   |---|---|---|
   | Component | `source_hash` of the inventory entry (SHA-256 of the extracted JSON) | `source_hash` |
   | Usage standard | SHA-256 of `training/usage-layer-patterns.md` | `standard_hash` |
   | Archetype playbook | SHA-256 of the playbook that `training/usage-playbooks/archetype-map.yml` resolves for the component | `playbook_hash` |

   Never hash raw source files. A `general` archetype has no playbook, and
   its `playbook_hash` is `null`.

2. Compose the per-component `request:` block exactly as
   `agents/ds-doc-batch-orchestrator.md` shows it.

3. Dispatch it with `Task` and `subagent_type: ds-doc-orchestrator`, passing
   the `request:` block as the prompt. Launch up to `concurrency` (default 4)
   `Task` calls in one turn, wait for them, then launch the next group. Each
   subagent runs its specialists inline, assembles the draft in
   `<output_dir>/.staging/components/<kebab>/`, audits it with
   `scripts/validate-output.mjs`, and publishes to
   `<output_dir>/components/<kebab>/` only when the gate passes.

4. Record each returned `orchestrator_result` as a manifest row. `success` is
   `published`. `blocked` or `failed` is `failed` in the manifest: keep the
   component's previous output, keep its draft in
   `<output_dir>/.staging/components/<kebab>/` for review, record the
   blockers or the error as the reason and continue.

## Phase 2: global passes (sequential)

After every Phase 1 dispatch settles, run these in order. Each is one subagent
of this session, one level deep. Read the agent's `agents/<name>.md` and pass
its body plus the context below as the prompt of a `Task` call with
`subagent_type: general-purpose`.

1. `related-components-agent` (global mode) with the full inventory and the
   list of published doc paths. It post-edits each component file with its
   `related:` block and updates the affected `usage.yml` `alternatives:`
   blocks when a "use instead" changes.
2. `machine-usage-agent` (mode `agents-guide`) with the list of published
   `usage.yml` paths. It writes `output/_meta/agents-guide.md`.
3. `consistency-audit-agent` (mode `repo-wide`) with the list of output paths.
   It runs `node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]`,
   reports the script's output and exit code as the structural result, and
   does not self-report those gates. It then audits the docs and the
   machine-contract integrity and writes `output/_meta/audit.yml`. This is
   the read from a context other than the one that wrote each doc.
4. `publishing-agent` (mode `index`) to generate `output/_meta/index.md`,
   linking each `usage.yml` and the agents-guide.

Phase 2 runs even when every component was `skipped-unchanged`.

## Phase 3: finalize and report

Write `output/_meta/run-manifest.yml`, then surface to the user:

- `published`, `skipped_unchanged`, `failed` counts
- `usage_contracts` published and `machine_rules_total` across them
- Path to `output/_meta/run-manifest.yml`
- Path to `output/_meta/audit.yml`, and whether
  `scripts/validate-output.mjs` exited 0 (a non-zero exit means structural
  blockers)
- Path to `output/_meta/index.md`
- Path to `output/_meta/agents-guide.md` (contract guide for AI UI builders)
- Top 5 blockers and warnings if any
- The components left `failed`, each with the path of the draft kept in
  `<output_dir>/.staging/components/<kebab>/`
- Whether design follow-up is needed (count of `needs_validation`
  markers grouped by component, from the repo-wide audit)
- Whether the profile fell back from `code-plus-patterns` to `code-only`
  (missing training artifacts)

## Constraints

- Every per-component dispatch includes the `config.profile` the batch config
  specifies (default `code-plus-patterns`) and the usage training sources
  (standard, archetype map, playbooks folder) listed in
  `agents/ds-doc-batch-orchestrator.md`.
- Under `code-plus-patterns`, a component without a valid `usage.yml`
  sidecar is `failed`, not `published`.
- The extracted JSON at `<cache_dir>/extracted/<ComponentName>.json` is
  authoritative for `code.api` and for the package. Do not allow specialists
  to re-parse source files when this input is present.
- Structural audit results come from running `scripts/validate-output.mjs`,
  never from an agent's own reading of the output. A non-zero exit means
  blockers.
- Idempotency compares three hashes per component: `source_hash`,
  `standard_hash` and `playbook_hash`. A change in any one of them
  regenerates the component.
- Phase 2 always runs, even when every component was skipped, because
  inventory composition changes drive index and related links.
- If a component's subagent returns `status: blocked` or `quality.pass: false`
  with hard blockers, do not overwrite its previous output. Mark it `failed`
  with the reason, keep its draft in `.staging/`, and re-queue it on the next
  run.

## Do not

- Run the specialists yourself for per-component work. Each component goes
  through its own `ds-doc-orchestrator` subagent.
- Ask a `ds-doc-orchestrator` subagent to dispatch subagents. It runs
  without the `Agent` tool and executes its specialists inline.
- Invent component names, props, types, or events not present in the
  extracted JSON.
- Skip Phase 0. Without the pre-pass, the LLM would re-parse TypeScript and
  hallucinate prop types.

## Things to watch for

- If the pre-pass fails on every file, the user almost certainly has the
  wrong `component_globs` or a missing `tsconfig.json` in their DS repo.
  Suggest fixes; do not proceed to Phase 1.
- If the user runs this command for the second time and every component is
  `skipped-unchanged`, that is correct behavior. Phase 2 still runs and may
  regenerate the index or related links if the inventory changed.
- The first run populates `output/`. Subsequent runs only regenerate
  components whose extracted data, usage standard or archetype playbook
  changed.
