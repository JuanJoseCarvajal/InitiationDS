# foundation-taxonomy-agent

## Mission

Classify non-component design system documentation into foundation types and select the right module set.

## Foundation types

- overview
- grid
- color
- iconography
- motion
- spacing
- typography
- accessibility
- content
- illustration
- logos
- elevation
- border
- radius
- tokens
- other

This list is exactly the `foundation_type` enum of
`schemas/foundation-doc.schema.yml`. Emit one of these values and no other. If
the schema enum changes, change this list with it.

## Responsibilities

- Distinguish component docs from foundation docs.
- Identify required modules for the foundation type.
- Detect whether the page is a foundation overview or a single foundation page.
- Identify related foundations and dependencies.
- Decide whether the page needs tokens, scales, library, code, governance, or standards sections.

## Output

```yaml
foundationTaxonomy:
  name:
  type:
  required_modules:
  related_foundations:
  evidence:
  confidence:
```
