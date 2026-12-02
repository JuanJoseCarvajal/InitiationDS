---
title: Elevation
foundation_type: elevation
status: unknown
confidence: medium
---

# Elevation

Elevation is used to show depth and stacking order between surfaces. It helps users understand which elements sit above the main surface.

## Aliases

Elevation may also be called shadows, shadow tokens, surface tokens, depth, or z-index.

## Usage

Use elevation when a component sits above the main surface, such as a dialog, sheet, snackbar, popover, or fixed button bar.

Do not use shadows only to define boundaries. Use color or borders instead.

## Shadow types

| Type | Use case |
|---|---|
| Shallow above | Sheet headers, full-screen modals, floating button docks |
| Shallow below | Dialogs, menus, popovers, date pickers |
| Deep below | Tooltips and snackbars |

## Accessibility

Do not rely on shadows alone to define boundaries. Use color or borders instead. Accessibility guidance beyond this rule was not provided and needs validation.

## Constraints

Observed source notes that shadows are supported only in light mode. Dark mode behavior needs validation before publication.

## Evidence

- Purpose, aliases, common use cases, shadow types, and light mode constraint were observed in source text.
- Token names, numeric values, dark mode behavior, and implementation APIs are missing.
