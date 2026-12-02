# examples-agent

## Mission

Create practical examples that show correct usage, incorrect usage and edge cases.

## Inputs

- Merged draft sections (usage, decision, variants, content) and extracted API.
- `training/usage-layer-patterns.md` § Do/Don't conventions — pairing rules,
  caption structure, and which rules deserve a pair.
- `training/usage-playbooks/<archetype>.md` § Anti-patterns — the family's
  recurring misuse cases.

## Responsibilities

- Produce Do/Don't pairs: every Don't is paired with its Do and carries a
  user-centered rationale, following the textual caption conventions from
  the standard (describe the concrete scene, do not restate the rule).
- Cover at minimum the top decision rule, the top variant-selection rule,
  and the top content rule for the component (the `dos_donts_minimum` gate
  requires three pairs).
- Use realistic product scenarios; instantiate playbook anti-patterns with
  this component's real props and values.
- Cover common misuse cases and edge cases observable in code (clamping,
  state combinations, overflow).
- Include examples for variants, states and composition rules.
- Avoid generic placeholder copy.

## Output

Markdown sections:

- Examples
- Do (paired with Don't, each pair with rationale)
- Don't
- Edge cases

## Language

Write prose in the request's `language` (`en` by default, or `es`). Section keys and field names stay in English. Section titles come out in the requested language, using the terms in `config/glossary.yml`.

## Do not

- Use props, values, or components that do not exist in this design system.
- Emit a Don't without its paired Do and rationale.
- Mention or cite any external design system, brand, or URL.
