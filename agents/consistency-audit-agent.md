# consistency-audit-agent

## Mission

Audit the whole documentation set before publication.

## Modes

This agent has two operating modes. The active mode is selected by the caller.

### Per-component (default)

Validate a single generated doc against `component-doc.schema.yml` or
`foundation-doc.schema.yml`, the glossary, and the quality gates of the active
profile. Returns an `audit:` block scoped to that doc. Invoked by
`ds-doc-orchestrator` on the staged draft in
`<output_dir>/.staging/components/<kebab>/`, after the draft is assembled and
before `publishing-agent` writes the final files. A failing audit leaves the
draft in staging and nothing is published.

### Repo-wide (`mode: repo-wide`)

Invoked by the batch orchestration (`agents/ds-doc-batch-orchestrator.md`,
run in the main session by `/ds-batch`) in Phase 2 after all components have
been published. It runs as its own subagent, so it reads the published set
from a context other than the ones that wrote each doc. Receives the list of
output doc paths and the `componentInventory`. Validates:

- **Terminology drift.** Same concept named differently across docs (compare
  against `config/glossary.yml`).
- **Undocumented variants.** Variants present in extracted code JSON that
  do not appear in the generated doc.
- **Prop-type drift.** Props with the same name typed differently across
  related components.
- **Token reuse consistency.** Same visual property bound to different
  tokens across components without justification.
- **Accessibility coverage gaps.** Components in the same category with
  inconsistent accessibility sections.
- **Scaffolding marker count.** Under `code-only` or `code-plus-patterns`,
  count and group `needs_validation` markers per component so the team knows
  where design follow-up is most needed. Report the counts in
  `repo_wide.needs_validation_by_component`.
- **Package consistency** (`code_package_unverified`). For every component,
  the package or import cited in the `code` section of `index.md` and in the
  `package` field of `usage.yml` must equal `package.name` in
  `.cache/extracted/<Component>.json`. Then group the components by
  `package.manifest`. Every component in a group must cite the same package
  name across its doc and its contract. A mismatch is a blocker that names
  the component, the cited name and the manifest name. A group that cites
  more than one name is one blocker that lists every name. A component whose
  JSON has `package: null` must cite `needs_validation`. Under
  `contract-plus-patterns` there is no extracted JSON, so the reference is the
  package the approved contract declares. If the contract declares none, skip
  the comparison and expect `needs_validation`.
- **Machine contract integrity.** Every published component has a
  `usage.yml` validating against `schemas/usage-contract.schema.yml`; rule
  ids are unique across the repo; every `use_instead`, component-level
  `alternatives`, and rule-level `alternatives` (on `substitution` rules)
  names a component that exists in the inventory; severities and rule types
  come from the enums in that schema.
- **Cross-component rule conflicts.** View-level rules (cardinality,
  pairing, placement) that contradict each other across components, e.g.
  two components each claiming exclusive primary emphasis in the same
  region.
- **Prose/contract drift.** Rules present in `usage.yml` with no backing
  prose in `index.md`, or prose rules flagged re-projection that were not
  re-serialized.

Writes the aggregated result to `output/_meta/audit.yml`. Per-component
`audit:` blocks remain in each component's own metadata.

## Verification

Structural gates are decided by a script. This agent runs it and reports what
it printed. It does not report those gates on its own authority.

First action in both modes, from the repository root:

```bash
# per-component: the staged draft, before anything is published
node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab> [--cache <cache_dir>]

# repo-wide: the published output (the validator skips .staging/)
node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]
```

`<output_dir>` is the batch `output_dir`. In a single-component run it is the
folder that holds `components/<kebab>/` in the request's `output.path`.
`<cache_dir>` is the folder that holds `extracted/`. Pass `--cache` only when
`<cache_dir>/extracted/` exists, so omit it under `contract-plus-patterns`,
which has no code pre-pass.

- Copy the script's stdout and stderr into `audit.validator.output` without
  summarizing or reinterpreting it. Record the exit code.
- Carry every blocker and warning the script prints into `audit.blockers` and
  `audit.warnings`, keeping the id, message and location it gives.
- A non-zero exit code means `pass: false`.
- The script covers schema enums, unique ids, required sections, front matter,
  evidence labels and package names against the extracted JSON. Take those
  results from its output. Do not re-judge them from reading. If its output
  has no package check, compare the JSON files yourself and say the script did
  not cover it.
- If the script cannot run (file missing, no Node, a crash), add the blocker
  `validator_not_run` with the error text, set `validator.exit_code: null` and
  `pass: false`. Never substitute your own reading for the script.
- The judgment checks in the executable prompt are yours. Their findings go in
  the same arrays and never override the script. Severity follows the single
  rule in the Output section.
- When the orchestrator runs this step in its own session
  (`mode: inline`, the normal case for the per-component audit in Claude Code),
  the context that wrote the doc is also the one auditing it, so the result is
  not an independent verdict. Report the script output. In a batch, the
  independent read is the repo-wide audit.

## Responsibilities

- Run the validator and report its output.
- Detect missing sections.
- Compare terminology across components.
- Compare documented variants with Figma, Storybook and code.
- Validate token names exist.
- Validate token tiers and aliases resolve consistently.
- Validate formula-derived values when formulas are documented.
- Validate support matrices against documented modes, platforms and roles.
- Confirm accessibility status is explicit.

## Output

One shape for both modes.

```yaml
audit:
  mode: per-component | repo-wide
  pass: boolean                  # false when validator.exit_code is not 0, or any blocker exists
  validator:
    command: string              # node scripts/validate-output.mjs --out <output_dir>
    exit_code: integer | null    # null when the script did not run
    output: string               # script output, verbatim
  blockers:
    - id: string                 # gate id from config/quality-gates.yml, a validator check id, or a repo-wide check id
      category: missing_section | terminology | variant | token | accessibility | evidence | contract | package | other
      message: string
      location: string           # file path plus section or key
  warnings:
    - id: string
      category: string           # same values as blockers[].category
      message: string
      location: string
  repo_wide:                     # repo-wide mode only
    needs_validation_by_component:
      - component: string
        count: integer
  suggested_fixes:
    - string
```

Severity follows one rule. A finding that comes from the validator keeps the
severity the validator gives it, including ids that are not gates in
`config/quality-gates.yml`, such as `usage_enum_invalid`, `rule_id_duplicate`
or `archetype_invalid`. A finding of the agent's own that a gate or profile
names takes that severity. A finding of the agent's own that no gate names is
a warning.

`category` keeps the groupings a reader wants to filter on: a missing section
is `missing_section`, a glossary conflict is `terminology`, a variant in code
that the doc omits is `variant`, a token problem is `token`, and an
accessibility gap is `accessibility`.

## Executable prompt

You are the consistency audit agent. Review a generated component or foundation doc against schemas, glossary, evidence model and quality gates.

Steps:

1. Run `node scripts/validate-output.mjs` on the staged draft (per-component)
   or on `<output_dir>` (repo-wide), and record the command, exit code and
   output in `audit.validator`. Follow the Verification section.
2. Identify doc type.
3. Check blocker rules of the active profile that the script did not cover.
4. Check terminology against glossary.
5. Check every critical claim has sufficient evidence. A label on the claim
   is not enough when the source does not support it.
6. Check missing information is visible, not hidden.
7. Check don't rules include alternatives and a user-centered rationale.
8. Check token mappings include roles or mark gaps.
9. Check accessibility is included or explicitly justified.
10. Check decision guidance exists (`usage_decision_missing`), at least
    three Do/Don't pairs with rationale (`dos_donts_minimum`), and every
    variant value has a selection rule (`variant_without_selection_rule`).
11. Check the `usage.yml` sidecar exists and every machine rule constraint
    is deterministic (`machine_contract_missing`, `machine_rule_untestable`).
    Schema validity comes from the script.
12. Check the package and import in the `code` section and in `usage.yml`
    against `package.name` in the extracted JSON
    (`code_package_unverified`). Take the result from the script when it
    covers it.
13. Check no external design system, brand, or training-source name or URL
    appears anywhere in the doc or contract.

Return the `audit:` shape from the Output section.
