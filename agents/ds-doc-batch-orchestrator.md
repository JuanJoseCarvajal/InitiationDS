# ds-doc-batch-orchestrator

## Mission

Generate documentation for every component in a design system repository in
one invocation. Wrap the existing per-component `ds-doc-orchestrator` with a
four-phase batch driver (Phase 0 to Phase 3) that handles the pre-pass,
parallel fan-out, global cross-component analysis and audit, and idempotent
re-runs.

## Where it runs

This file is a specification, not a registered Claude Code agent. The
`/ds-batch` command (`.claude/commands/ds-batch.md`) makes the main session
follow it. The driver runs in the main session and does not rely on nested
subagents, because nesting is not available everywhere. Claude Code caps the
depth and a setting can turn it off, and other runtimes forbid it. The
workflow keeps to one level of subagents:

- The main session runs this driver: Phase 0, the fan-out, Phase 2 and Phase 3.
- Each `ds-doc-orchestrator` subagent documents one component and runs the
  specialist steps itself, in `inline` mode, reading each `agents/<name>.md`
  and executing it in its own context.
- Each Phase 2 global agent is also one subagent of the main session.

## When to use

- The user wants to document an entire design system repo at once.
- The repo is local and source code is the primary (or only) input.
- Output is Markdown to a folder.

For a single-component run, use `ds-doc-orchestrator` directly. For mixed
component + foundation batches, run two passes (one per type) so quality gates
apply correctly.

## Inputs

```yaml
batch_request:
  config_path: config/batch.config.yml    # required
  components_filter: []                   # optional: subset of component names
  force_regen: false                      # optional: ignore the hash cache
```

The orchestration reads `batch.config.yml` to resolve `ds_repo_path`,
`output_dir`, `profile`, `concurrency`, and the location of the prebuilt
inventory at `<cache_dir>/inventory.yml`. A relative `ds_repo_path`,
`output_dir` or `cache_dir` resolves against the root of this repository (the
folder that contains `config/`), not against the current working directory.
The default config points `ds_repo_path` at `fixtures/sample-ds`.

## Phases

### Phase 0: pre-pass (deterministic, not LLM)

Run by the `/ds-batch` command before Phase 1. If the orchestration starts
without Phase 0 having run, run it yourself via `Bash`, from the repository
root:

```bash
(cd scripts && npm install && npm run all)
```

`npm run all` runs `extract-code.mjs` and then `build-inventory.mjs` with the
default `config/batch.config.yml`. For another `config_path`, run the two
scripts directly from `scripts/` and pass the config as `--config`, either
absolute or relative to `scripts/`:

```bash
(cd scripts && npm install \
  && node extract-code.mjs --config <config_path> \
  && node build-inventory.mjs --config <config_path>)
```

Outputs:

- `.cache/extracted/<ComponentName>.json`, one per component, shape matches
  the `code.api` field of `schemas/component-doc.schema.yml`. It also carries
  `package: {name, version, manifest}`, read from the owning `package.json`.
- `.cache/inventory.yml`, a single file whose shape matches `componentInventory`
  from `agents/discovery-agent.md` plus a `source_hash` per entry.

The pre-pass summary counts files in four states: `ok`, `no-component`,
`failed` and `name-collision`.

- `no-component`: the file matched a glob but exports no component. It is
  excluded from Phase 1 and is not a failure.
- `failed`: the file could not be parsed. It stays in the inventory with
  `extraction_status: failed` and is excluded from Phase 1.
- `name-collision`: two files derive the same component name. The pre-pass
  keeps the first by path order and does not extract the other. The collision
  has no JSON of its own and does not enter the inventory. It is listed in
  `.cache/extracted-index.json`.

Under the `contract-plus-patterns` profile the pre-pass does not run, because
there is no product code. This driver then has no inventory to fan out from.
Run `ds-doc-orchestrator` once per component instead.

### Phase 1: per-component runs in parallel

Read `.cache/inventory.yml`. Read the previous `output/_meta/run-manifest.yml`
if present. For each component:

1. Compare three hashes with the previous manifest row of that component. If
   `force_regen` is false and none of them changed, mark
   `status: skipped-unchanged` and copy the previous output path into the new
   manifest. Skip the dispatch. If any one of them changed, regenerate.

   | Hash | Current value | Stored in the manifest row as |
   |---|---|---|
   | Component | The entry's `source_hash` from the inventory (SHA-256 of the extracted JSON) | `source_hash` |
   | Usage standard | SHA-256 of `training/usage-layer-patterns.md` | `standard_hash` |
   | Archetype playbook | SHA-256 of the playbook that `training/usage-playbooks/archetype-map.yml` resolves for the component | `playbook_hash` |

   A component whose archetype is `general` has no playbook, and its
   `playbook_hash` is `null`.
2. Otherwise compose a per-component `request:` block matching the existing
   shape from `docs/orchestrator.md`:
   ```yaml
   request:
     doc_type: component
     name: <ComponentName>
     language: <language from batch.config.yml, default en>
     sources:
       code:
         - label: extracted-api
           type: extracted-json
           locator: .cache/extracted/<ComponentName>.json
         - label: source
           type: repo
           locator: <ds_repo_path resolved against the repo root>/<source_file from inventory>
       usage_training:
         - label: usage-standard
           locator: training/usage-layer-patterns.md
         - label: archetype-map
           locator: training/usage-playbooks/archetype-map.yml
         - label: playbooks
           locator: training/usage-playbooks/
     output:
       format: markdown
       path: <output_dir>/components/<kebab-name>/index.md
       sidecar: <output_dir>/components/<kebab-name>/usage.yml
     config:
       glossary_path: config/glossary.yml
       quality_gates_path: config/quality-gates.yml
       profile: <profile from batch.config.yml, default code-plus-patterns>
       cache_dir: <cache_dir from batch.config.yml>
     componentInventory: <the inventory entry for this component>
   ```
   `<kebab-name>` is the inventory entry's `kebab_name`.
3. Dispatch one `ds-doc-orchestrator` subagent via `Task`
   (`subagent_type: ds-doc-orchestrator`) and pass the `request:` block as its
   prompt. The inventory entry travels in the request as `componentInventory`,
   so `discovery-agent` returns it unchanged (see its Batch mode note). The
   subagent runs its specialists inline and has no `Agent` tool, so do not
   ask it to dispatch.

Run up to `concurrency` (default 4) dispatches in flight at a time. Launch
multiple `Task` calls in the same turn to fan out; wait, then launch the next
batch.

Each subagent assembles its component's draft in
`<output_dir>/.staging/components/<kebab-name>/`, audits it, and writes to
`<output_dir>/components/<kebab-name>/` only when the audit passes (see
`agents/ds-doc-orchestrator.md`).

Collect each `orchestrator_result` and persist it as a row in the in-progress
run manifest, including the `mode` of each `agents_run` entry so a reader can
tell dispatched steps from inline ones. Map the result's `status`:

- `success` is `published`.
- `blocked` or `failed` is `failed` in the manifest. Keep the component's
  previous output (if any), keep its draft in
  `<output_dir>/.staging/components/<kebab-name>/` for review, record the
  `quality.blockers` or the error as the reason, keep the original `status`
  in the row, and continue.

One row per component in `output/_meta/run-manifest.yml`:

```yaml
- name: <ComponentName>
  status: published | skipped-unchanged | failed
  orchestrator_status: success | blocked | failed   # the orchestrator_result status; absent when skipped
  output_path: output/components/<kebab-name>/index.md
  source_hash: <sha256>      # inventory entry's source_hash
  standard_hash: <sha256>    # SHA-256 of training/usage-layer-patterns.md
  playbook_hash: <sha256>    # SHA-256 of the resolved playbook; null for archetype general
  agents_run: []             # name, status and mode of each step, as returned
  staging_path: <path>       # only when the draft was kept for review
  reason: <string>           # blockers or error when status is failed
```

### Phase 2: global passes (sequential)

After every Phase 1 dispatch settles, the main session runs these in order.
Each is one subagent of the main session, so the nesting stays one level
deep. To dispatch one, read its `agents/<name>.md` and pass the body plus the
context below as the prompt of a `Task` call with
`subagent_type: general-purpose`.

1. **related-components-agent (global).** Invoke with the full inventory and
   the list of just-published doc paths. It writes a `related:` block into
   each component doc as a post-edit pass. When this pass changes a
   "use instead" target or condition, it must update the `alternatives:`
   block of the affected component's `usage.yml` in the same pass so prose
   and contract never drift.
2. **machine-usage-agent (agents-guide mode).** Invoke with the list of all
   published `usage.yml` paths. It writes `output/_meta/agents-guide.md`: how
   an AI agent should consume the contracts, the component index with
   archetypes, and the global cross-component rules (view-level cardinality,
   pairing).
3. **consistency-audit-agent (repo-wide).** Invoke with `mode: repo-wide`
   and the list of all output paths. The audit runs
   `node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]`
   over the published output and reports the script's output in
   `audit.validator`. The validator skips `.staging/`, so drafts kept for
   review do not count. On top of that the audit checks terminology
   drift across files, duplicate variant names, prop-type drift, token reuse,
   package consistency (`code_package_unverified`), machine contract integrity
   (schema validity, unique rule ids, alternatives that exist, testable
   constraints), and cross-component rule conflicts. It writes
   `output/_meta/audit.yml`. Because this subagent has its own context, it is
   the read of the published set from a context other than the ones that
   wrote each doc. If the result has no `audit.validator` block, run the
   script yourself with `Bash` and treat a non-zero exit code as blockers.
4. **publishing-agent (index only).** Invoke with `mode: index` to generate
   `output/_meta/index.md` from the inventory categorization, linking each
   component's `usage.yml` and the agents-guide. The agents-guide is already
   written by `machine-usage-agent`. Publishing links it and leaves its
   content untouched.

These run even when every component was `skipped-unchanged`, because inventory
composition (a new or removed component) changes the index and related links.

### Phase 3: finalize

Write the final `output/_meta/run-manifest.yml`. Emit a summary to the user
listing:

- Components published / skipped / failed counts
- Total blockers and warnings from the repo-wide audit, and the exit code of
  `scripts/validate-output.mjs`
- The `failed` components that kept a draft in `.staging/`, with its path
- Path to the manifest and index

## Output

```yaml
batch_result:
  run_id: <ISO timestamp>
  profile: code-plus-patterns
  total_components: <N>
  published: <N>
  skipped_unchanged: <N>
  failed: <N>
  output_dir: output/
  manifest_path: output/_meta/run-manifest.yml
  audit_path: output/_meta/audit.yml
  index_path: output/_meta/index.md
  agents_guide_path: output/_meta/agents-guide.md
  usage_contracts: <N>            # usage.yml files published
  machine_rules_total: <N>        # rules across all contracts
  blockers: []
  warnings: []
```

## Executable prompt

You are the DS doc batch orchestrator, running in the main session. Given a
`batch_request`, generate documentation for every component in the configured
design system repository.

Steps:

1. Read `batch_request.config_path` (default `config/batch.config.yml`) to
   resolve all batch settings.
2. Ensure `.cache/inventory.yml` exists. If absent or older than the
   `batch.config.yml`, run the Phase 0 commands from the repository root
   before continuing.
3. Read the previous `output/_meta/run-manifest.yml` if present.
4. Run Phase 1 with bounded parallelism (`concurrency` field), dispatching one
   `ds-doc-orchestrator` subagent per component.
5. Run Phase 2 globally even if Phase 1 had zero regenerated components.
6. Write the final manifest.
7. Report a summary back to the user.

Do not:

- Invent token names, ARIA semantics, or props that the extracted JSON does
  not contain.
- Publish a component whose orchestrator returned `status: blocked` or
  `status: failed`.
- Accept an audit that was not backed by a run of
  `scripts/validate-output.mjs`.
- Skip Phase 2 to save time.
- Run the per-component specialists yourself. Each component goes through its
  own `ds-doc-orchestrator` subagent.
- Ask a subagent to dispatch other subagents. The workflow keeps to one
  level of subagents.

Critical contracts:

- Each component dispatch must include the profile from `batch.config.yml`
  (default `code-plus-patterns`) so quality gates apply the overrides from
  the matching `config/profiles/*.yml`. If the profile's
  `required_training_inputs` are missing, fall back to `code-only` and
  record the downgrade in the manifest.
- The extracted JSON is authoritative for `code.api` and for the package.
  `code-api-agent` must not re-parse source when this input is present, and
  every package or import in a doc or contract must equal `package.name` from
  that JSON.
- Under `code-plus-patterns`, every published component must ship its
  `usage.yml` sidecar; a component without a valid contract is `failed`,
  not `published`.
- Idempotency compares three hashes per component: the `source_hash` in the
  inventory, the SHA-256 of `training/usage-layer-patterns.md` and the SHA-256
  of the resolved playbook. Each is stored in the component's manifest row
  (`source_hash`, `standard_hash`, `playbook_hash`). A change in any one
  re-queues the component. Do not hash raw source files (formatting changes
  would invalidate the cache).

## Failure modes and resume

- **Pre-pass fails** (e.g., a TS file has a syntax error): the failing file is
  recorded in the inventory with `extraction_status: failed` and skipped from
  Phase 1. The rest of the batch proceeds.
- **Per-component dispatch ends `blocked` or `failed`**: the component keeps
  its previous output if one exists, is marked `failed` in the manifest with
  the reason, keeps its draft in `<output_dir>/.staging/components/<kebab-name>/`
  and is re-queued automatically on the next run. The next run clears that
  draft before it assembles a new one.
- **Phase 2 fails**: Phase 1 outputs are preserved; manifest records Phase 2
  status as `failed` so the user can re-run just Phase 2.

## Related

- `agents/ds-doc-orchestrator.md` is the per-component workflow this driver
  dispatches, one subagent per component.
- `.claude/commands/ds-batch.md` is the command that makes the main session
  run this spec.
- `docs/workflow.md` § Batch is the workflow overview.
- `docs/orchestrator.md` § Batch request is the input contract.
- `config/batch.config.yml` is the user-facing config.
- `config/profiles/code-only.yml` and `config/profiles/code-plus-patterns.yml`
  hold the quality gate overrides.
- `scripts/extract-code.mjs` and `scripts/build-inventory.mjs` are the
  pre-pass.
- `scripts/validate-output.mjs` is the deterministic output validator the
  audit runs.
