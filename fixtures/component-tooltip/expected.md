---
title: Tooltip
category: overlay
status: unknown
confidence: medium
---

# Tooltip

Tooltip displays a short text label next to a trigger element. [observed · figma] It helps users understand an interface object without interrupting the current task. [recommended · pattern]

## Usage

Use Tooltip when a compact control, icon, or label needs a short clarification. [recommended · pattern] Do not use Tooltip for information required to complete a task; use visible helper text instead. [recommended · pattern]

## Anatomy

| Part | Evidence | Description |
|---|---|---|
| Trigger | needs_validation | Element that opens the tooltip. Not part of the inspected design node. |
| Surface | observed · figma | Container for tooltip content. |
| Content | observed · figma | Short text label. |
| Arrow | observed · figma | Pointer that visually relates the tooltip to the trigger. |

Whether each part is required or optional is not in the design node. [needs_validation]

## Variants

The component supports placement variants for top, bottom, left, and right, including start and end alignment. [observed · figma]

## Accessibility

Keyboard and screen reader behavior require runtime validation. [needs_validation] Tooltip content should be available on focus, not only on hover. [recommended · pattern]

## Evidence

- Placement, content, arrow, color, spacing, radius, and typography were observed in the design node.
- Whether the trigger belongs to the component, runtime behavior, token mapping, and accessibility behavior need validation.
