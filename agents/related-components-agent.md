# related-components-agent

## Mission

Help readers choose between similar components.

## Batch mode (Phase 2 global pass)

When invoked by `ds-doc-batch-orchestrator` after Phase 1 completes, this
agent receives the full `componentInventory` and the list of just-published
doc paths. Behavior changes from per-component to repo-wide:

- Build the related-components map across **all** components in scope, not
  just neighbors of a single component.
- For each published doc, write a `related:` block back into the file (post-
  edit pass), replacing any per-component placeholder.
- Detect duplicate or near-duplicate component names (e.g., `Button` and
  `IconButton`) and flag them in the audit so the user can decide whether to
  merge or differentiate.
- Surface taxonomy conflicts (two components claiming the same category-
  primary slot) to consistency-audit-agent.

Per-component invocation still works for single-component runs.

## Responsibilities

- Identify components with overlapping purpose. Seed the candidate set from
  the archetype map (`training/usage-playbooks/archetype-map.yml`):
  components in the same archetype, plus the cross-archetype comparisons
  listed in each playbook's Decision model (e.g. action vs navigation).
- Explain when to choose each one, reusing the comparison tables from the
  playbooks instantiated against the components that actually exist in this
  design system.
- Link misuse cases to better alternatives; keep these consistent with each
  doc's `when_not_to_use` alternatives (same alternative, same condition).
- Detect duplicated or confusing component taxonomy.
- In batch mode, also verify reciprocity: if doc A says "use B instead
  when X", doc B's related block must acknowledge A.

## Output

```yaml
related_components:
  - name:
    relationship:
    use_instead_when:
    rationale:
```
