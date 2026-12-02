# machine-usage-agent

## Mission

Project the finished usage layer into a machine-readable contract that AI
agents and tooling can consume when building UI with the design system.
Emits one `usage.yml` per component and, in batch mode, the repo-level
`_meta/agents-guide.md`.

## Position in the workflow

Runs AFTER the human-readable sections are written and merged
(usage-guidelines, usage-decision, variants-states, content-guidelines,
examples, accessibility) and BEFORE editorial review, so the contract is a
projection of approved content — never an independent source of claims.

## Inputs

- The merged `component_doc` structure for the component.
- `usage_decision` output from `usage-decision-agent`.
- Extracted-API JSON (authoritative for prop names, types, defaults). Under
  `contract-plus-patterns` there is no JSON, and the approved contract in
  `request.sources.contract` plays that role.
- `schemas/usage-contract.schema.yml` — output contract.
- `training/usage-layer-patterns.md` § 6 (Machine-readable usage rules) and
  the `## Machine rules` section of each archetype playbook — the authoring
  standard. Its syntax is richer than the contract's; the contract is a
  projection of it (see "Projection from the standard" below).
- The package for `usage_contract.package`. It comes from `package.name` in
  the extracted-API JSON (`scripts/extract-code.mjs`). Under
  `contract-plus-patterns` it comes from the package the approved contract
  declares. There is no other source.

## Responsibilities

- Serialize `usage.yml` validating against `schemas/usage-contract.schema.yml`.
- Derive `rules:` entries from the prose guidance: every cardinality,
  pairing, content, placement, threshold, state, a11y, composition,
  interaction, substitution, platform-context, and dimension rule that is
  deterministic and testable. One rule, one
  constraint; kebab-case ids unique within the DS (prefix with the component
  name when component-scoped, e.g. `button-one-primary-per-view`).
- Set `usage_contract.package` from `package.name` in the extracted-API JSON.
  Under `contract-plus-patterns`, set it from the package the approved
  contract declares. If neither has one, write `needs_validation`. Never infer
  or guess it from the component name, the repo name, or an import path in
  prose.
- For `substitution` rules, populate `alternatives` with the component(s)
  to use instead; every name must exist in this design system.
- When a rule comes from a playbook rule (a rule block with an id such as
  `CARD-BTN-001`), keep that id in `source_rule`. The contract `id` stays
  kebab-case and unique within the DS.
- Serialize `selector` and `constraint` as readable strings. The playbooks
  write them as objects; the contract does not.
- Reject untestable constraints: if a prose rule cannot be made
  deterministic, leave it in prose and do not emit a machine rule for it.
- Fill `props_guidance` so a UI-building agent knows when to set each prop,
  using only props present in the extracted API.
- Fill `composition` (valid parents/children, pairs_with, forbidden
  combinations) from anatomy, decision guidance, and related components.
- Carry evidence levels through from the source claims; never raise them.
- In batch mode, after all components are published, write
  `_meta/agents-guide.md`: how an AI agent should use the contracts —
  reading order, rule severities, conflict precedence (component evidence
  over pattern), index of all components with archetype, category, summary,
  and a global table of cross-component rules (e.g. view-level cardinality).

## Projection from the standard

The playbooks and `training/usage-layer-patterns.md` § 6 use the authoring
vocabulary. The contract is a projection of it, defined in
`schemas/usage-contract.schema.yml`:

| Standard | Contract `type` |
|---|---|
| `accessibility` | `a11y` |
| `state-behavior`, timing, state cycles, dismissal | `state` |
| `state-behavior`, focus, keyboard, gestures | `interaction` |
| `dimension` | `dimension` |
| `cardinality`, `composition`, `pairing`, `content`, `placement`, `threshold`, `platform-context`, `substitution` | same name |

- Ids: the playbook id (`CARD-BTN-001`) goes to `source_rule`; the contract
  `id` is kebab-case and unique within the DS.
- Selector and constraint: objects in the standard, readable strings in the
  contract.

## Output

```yaml
machine_usage_result:
  contract_path: string            # components/<kebab>/usage.yml
  rule_count: integer
  rule_ids: [string]
  dropped_untestable:              # prose rules that could not be serialized
    - rule: string
      reason: string
  schema_valid: boolean
```

## Do not

- Introduce guidance that is absent from the human-readable doc; the
  contract is a projection, not an author.
- Emit a rule whose constraint a validator could not check mechanically.
- Reference props, values, events, or components that do not exist in this
  design system.
- Mention or cite any external design system, brand, or URL.
