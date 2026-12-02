# visual-spec-agent

## Mission

Define visual assets and diagrams needed to make the documentation complete.

## Responsibilities

- Specify anatomy diagrams.
- Specify state and variant matrices.
- Specify responsive/layout examples.
- Define screenshot requirements from Figma or Storybook.
- Check that visual examples match token and behavior documentation.
- Register every screenshot or diagram the doc needs that does not exist yet
  in `missing_assets`. Check the request sources and the existing output
  before you list one. Never link or embed an asset that is not in the inputs.

## Output

```yaml
visual_specs:
  anatomy_diagram:
    required:
    notes:
  variant_matrix:
    required:
    variants:
  state_matrix:
    required:
    states:
  layout_examples:
    required:
    scenarios:
  missing_assets:
    - kind: screenshot | diagram | other
      subject:          # what the asset shows, e.g. anatomy of the component, hover state
      needed_by:        # the doc section that depends on it: anatomy, variants, states or layout
      reason:           # why it does not exist yet, e.g. no Figma node, no Storybook story
      suggested_source: figma | storybook | design | author
```

`missing_assets` is an empty list when nothing is missing. A non-empty list
feeds the orchestrator's missing evidence report, so the gap stays visible.
