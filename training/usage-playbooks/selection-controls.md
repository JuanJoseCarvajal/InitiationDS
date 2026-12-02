# Usage playbook: selection-controls

Archetype playbook for the documentation workflow. Derived from two anonymized public design systems (**reference system A** and **reference system B**), generalized so it applies to the selection components of any target design system. All guidance is pattern-derived (`evidence: recommended` unless noted); divergences between the reference systems are serialized as project decisions, never silently resolved.

---

## Scope

This family covers controls whose job is to **capture a choice as state** — not to execute an action and not to navigate. Generic members seen in the corpus:

| Generic component | Core contract |
|---|---|
| Checkbox | Zero, one, or many independent selections; effect typically deferred to a submit action |
| Radio button (group) | Exactly one selection from a mutually exclusive set; selecting one deselects the previous |
| Switch / toggle | One binary on–off state; effect applies immediately, reversibly, without confirmation |
| Segmented control | Single choice among 2–5 visible options that manipulates the current view |
| Star rating | Bounded 0–5 score, in an interactive (input) or descriptive (display) variant |

### How to recognize membership in an arbitrary DS

Classify a component into this archetype when any of the following hold:

- **By name:** checkbox, check, tick; radio, option button; switch, toggle, on–off; segmented control, segment(ed) button, view switcher, button toggle group; rating, stars, score input. Treat naming as a hint, not proof — a "toggle button" that fires an action belongs to the action archetype.
- **By props (concept-level, real names vary):** a boolean **checked/selected/on** state; a **value + options** pair with single- or multi-select semantics; an **indeterminate/mixed** state (checkbox family); a **group/name** concept that enforces mutual exclusion (radio family); a numeric **value within a fixed bounded scale** (rating family); a **read-only/disabled** state distinction.
- **By role/semantics:** accessibility roles equivalent to `checkbox`, `radio`, `radiogroup`, `switch`, or a single-select listbox/tablist used to change presentation rather than navigate; toggled state is exposed as checked/pressed/selected, not as a page change.
- **Exclusion test:** if activating the control triggers navigation or a one-shot action rather than persisting a state, it is **not** a selection control — route to button, link, or tabs.

---

## Decision model

### Decision tree (textual)

Start from the nature of the choice the user must make:

1. **Is the user choosing among options, or flipping one independent thing?**
   - Flipping one independent binary thing → go to 2.
   - Choosing among options → go to 3.
2. **Does the change take effect immediately, without a submit or confirmation step?**
   - Yes, and it is reversible → **switch**.
   - No — the value is persisted by a final submit button → **checkbox** (solitary, e.g. accepting terms).
   - The "flip" actually executes a one-shot action or needs confirmation → **button** (with a confirmation flow if destructive). Not this family.
3. **How many options may the user select?**
   - Zero, one, or many (independent) → **checkbox group**. If a parent governs children ("select all"), use nested checkboxes with an indeterminate parent state.
   - Exactly one → go to 4.
4. **How many options are there, and what do they do?**
   - Exactly 2 and they reduce to yes/no → **switch** (more familiar for binaries than a two-segment control).
   - 2–5 short options that change the **current view** (format, filter, content category) or replace a radio/dropdown inline → **segmented control**.
   - 2–5 options inside a form, list, dialog, or selectable tiles → **radio group**.
   - More than 5 options → **select (dropdown)**.
   - The "options" navigate to new content → **tabs**. Not this family.
5. **Is the user expressing a quality judgment on a fixed 0–5 scale?**
   - Collecting it → **star rating, interactive variant**. Displaying an existing score → **star rating, descriptive variant**. No score exists → omit the rating entirely.

### When to use each component

- **Checkbox:** multiple non-exclusive selections; a solitary opt-in confirmed by a final submit; batch actions and filtering in data tables; parent–child sub-selection lists. Typical contexts: forms (page, modal, side panel), surveys, settings, terms acceptance.
- **Radio group:** exactly one choice from 2–5 mutually exclusive options; forms, selectable tiles/cards, list items, dialogs, side panels, data tables, switching between configurations.
- **Switch:** a single binary setting whose effect applies immediately and is reversible without confirmation; settings, preferences, control centers. More prevalent on mobile/tablet (reference system A); also valid inline in web forms and components (reference system B).
- **Segmented control:** single choice among 2–5 options for four use cases — change a view's presentation format, filter a view, move between content categories within the same view, or replace a radio/dropdown with an inline single choice.
- **Star rating:** interactive variant to collect 0–5 feedback (0 = unrated, 5 = maximum); descriptive variants to display an existing or average score.

### Confusable pairs (X vs Y)

| Pair | Use the first when | Use the second when | Discriminating dimension |
|---|---|---|---|
| Checkbox vs switch | Selection is persisted by a final submit (forms, surveys, terms) | Change applies immediately with no submit (settings, control centers) | Moment of effect: deferred vs immediate. `Exception:` filtering checkboxes in web listing pages may apply instantly. |
| Radio vs checkbox | Exactly one option allowed, mutually exclusive | Zero, one, or many independent selections allowed | Selection cardinality |
| Switch vs button | Activating a persistent, reversible binary state | Executing a one-shot action, or anything needing confirmation | State vs action; reversibility |
| Segmented control vs switch | 2–5 options that are not yes/no (formats, periods, methods) | The option is strictly yes/no — the switch is more familiar | Nature of the binary |
| Segmented control vs button group | Single choice, ≤ 5 short options; connected background signals "pick one" | > 5 options, long labels, multi-select, or triggering tasks | Connected vs separated background; mental model |
| Segmented control vs tabs | Manipulating the current view (choose, filter, re-present) | Navigating to new content (a new view enters) | Manipulate vs navigate |
| Radio group vs select (dropdown) | ≤ 5 options — keeping them visible aids comparison | > 5 options — a collapsed control avoids overwhelming | Option count and visibility |
| Radio group vs segmented control | Single choice inside forms, lists, dialogs, tiles, stacked vertically | Compact inline single choice of ≤ 5, especially when it re-presents/filters the view | Presentation format and context |
| Nested checkboxes vs grouped switches | A "select all" or any control governing others (indeterminate parent) | Never — switches must remain independent of one another | Inter-control dependency |

---

## Variant and size selection

Map these concept-level dimensions onto the target DS's real variant and prop names.

### Switch — size

| Option | Use when |
|---|---|
| Default | A visible label and state text are needed; in forms or full pages. Label is required at this size. |
| Small / compact | No label or state text is needed and the control sits inline with other components (e.g., data-table rows). The on state must render a checkmark inside the control so state is perceivable without text. |

### Star rating — type × size

| Type | Size | Use when |
|---|---|---|
| Interactive (input) | Large, always 5 stars | The user must enter a rating; generous size encourages rating; full content width on narrow viewports. |
| Descriptive (static) | Medium (5 static stars) | Displaying an existing rating, always paired with a heading that says what is rated. |
| Descriptive (static) | Small (1 star + numeric value) | Compact inline average: numeric value before the star, optional trailing label with the total review count. |

Descriptive variants carry no interaction whatsoever; never mix input and display behavior in one variant.

### Segmented control — width and content

| Dimension | Option | Use when |
|---|---|---|
| Width | Fixed (equal segments) | Distribute the container width evenly across segments. |
| Width | Intrinsic (hug contents) | The track grows with content: segment width = label length + padding. |
| Content | Icon + label (+ optional paragraph) | Default — always pair icons with text labels. |
| Content | Icon only | Only when the icon is universally recognizable across cultures. |

### Checkbox — state and orientation

| Dimension | Option | Use when |
|---|---|---|
| State | Indeterminate | A parent checkbox whose children are only partially selected in a nested hierarchy. |
| Orientation | Vertical | Default and recommended — easier to read and scan. |
| Orientation | Horizontal | Only for compactness with very few options; less legible (permitted by reference system B only). |

### Radio group — orientation

Vertical is always preferred. **Divergence:** reference system A forbids horizontal layout (it breaks the label–control association); reference system B permits it as a compact option. If the target DS allows horizontal, restrict it to very few, very short options — and record the choice as a project decision.

### Radio group — preselection policy (project decision)

**Divergence:** reference system A requires exactly one option preselected; reference system B defaults to none. Resolution condition: preselect when a safe, reasonable default exists; leave all unselected when the choice must be deliberate (legal, billing, irreversible consequences). Apply one policy consistently per product; mark as `needs_validation`.

---

## Placement and layout

- Place checkbox and radio labels to the **right of the control** in LTR languages (mirror in RTL).
- Stack checkbox and radio groups **vertically by default**; vertical is recommended by both reference systems.
- Place the optional **group label above** the group of controls.
- In forms, keep at least **32px** of separation between a selection group and the next component (reference system B's value — map to the target DS's spacing token).
- When a long label wraps to a second line, **top-align the control with the first line** of text; the text wraps below, not beside, the control.
- Default-size switch: label above the control, state text (On/Off) beside it.
- Segmented control: usually matches the width of the main content; it may resize to fit within the content area.
- Star rating, interactive: full content width below ~600px viewports; on wider viewports it may span fewer columns provided **all stars stay on one line**. Stars never wrap.
- Star rating, small descriptive: the numeric value goes **before** the star (reads as "4.5 stars"), never after.
- Star rating, medium descriptive: always accompanied by a heading naming what the rating represents; never alone.

---

## Content rules

- **Checkbox/radio labels:** clear and concise; prefer fewer than 3 words.
- **Long labels:** wrap to a second line — never truncate. Truncation hides the meaning of the choice.
- **Group label:** sentence case; states what the user is selecting below.
- **Switch state text:** 3 words or fewer; **adjectives, not verbs** ("On/Off", not "Enable/Disable") — state text describes the resulting state, not the action.
- **Switch label:** required at default size; optional at small size.
- **Segmented control:** always pair icons with text labels; an icon-only segment requires universal cross-cultural recognition.
- **Star rating, small descriptive:** leading label = the numeric rating value; optional trailing label = total number of ratings.
- **Star rating scale:** never write values outside 0–5 and never represent other scales textually; the scale is fixed.

---

## Behavior and interaction conventions

- **Label activates the control.** Clicking or tapping the adjacent label toggles the checkbox, radio, or switch — programmatic association is mandatory (both reference systems; accessibility-bearing).
- **Touch targets:** the tap area includes the label; on mobile lists, the **entire cell/row** is the target — never just the control glyph.
- **Checkbox:** tapping toggles checked/unchecked; each checkbox is independent of the others unless a parent–child relation is declared.
- **Parent–child checkboxes:** checking the parent selects all children; unchecking it deselects all; partial child selection puts the parent into the **indeterminate** state.
- **Radio:** selecting an option automatically deselects the previous one; only one option is ever active; selecting a radio **never triggers navigation**.
- **Switch:** the change applies immediately on toggle; it represents persistent, reversible state — never a one-shot action; each switch is independent and never controls other switches.
- **Segmented control:** activating an inactive segment deselects the previous one; the active tile slides along the track to the new selection; if the control changes the content below, that content fades in/out.
- **Star rating, interactive:** tapping star N fills 1..N contiguously; tapping a lower star M deselects M+1..N; the value stays editable until the user submits with a final button.
- **Star rating, descriptive:** purely visual — no interaction handlers.
- **Keyboard contracts:** checkbox — Tab/Shift+Tab to navigate, Space to toggle; radio group — arrow keys move within the group, Space selects the focused option; switch — Tab to focus, Enter or Space to toggle.
- **State inventories** (map to the target DS's states): switch — on, off, focus, disabled, read-only; radio — selected, unselected, focus, disabled, read-only, error, warning; checkbox — unselected, selected, indeterminate.
- **AI presence:** when content is AI-generated, the component embeds the system's AI label, anchored either on the group label or on individual option labels (reference system B pattern; apply only if the target DS defines AI treatment).

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Use a switch for an option confirmed by a final submit button (e.g., accepting terms) | Checkbox | A switch promises immediate effect; a submit step breaks that contract |
| Use a switch for options that are not yes/no | Segmented control (or radio/dropdown by option count) | The switch is strictly binary |
| Use a switch to run a one-shot action (e.g., download) | Button | Turning the switch off would not undo the action; switches hold states, not actions |
| Make a switch control the state of other switches | Nested checkboxes with an indeterminate parent | Switches are independent by principle; "select all" belongs to checkboxes |
| Use a toggle for actions requiring confirmation (e.g., deleting a file) | Button with an explicit confirmation flow | Toggles apply changes without a confirmation step |
| Use radios when several options can be selected | Checkboxes | Radios enforce mutual exclusion |
| Offer more than 5 options as a radio group | Select (dropdown) | Too many visible options overwhelm scanning |
| Lay a radio group out horizontally | Stack options vertically | Horizontal layout makes it hard to associate each label with its control (reference system A prohibits it) |
| Limit the tap target to the radio circle or checkbox square | Include the label; on mobile, the whole row | A control-only target is too small and frustrating to hit |
| Use checkboxes when only one option may be chosen | Radio buttons (or a single-select button group) | Checkboxes signal independent multi-select |
| Truncate long checkbox/radio labels | Wrap to a second line, control top-aligned with the first line | Truncation hides what the user is agreeing to |
| Use a segmented control for a yes/no binary | Switch | The switch is the familiar control for binaries |
| Use icon-only segments with non-universal icons | Pair the icon with a text label | Icons alone are not understood across all cultures |
| Show the medium descriptive rating when no rating exists (all stars empty) | Omit the stars entirely | Empty stars are read as "rated zero", not "unrated" |
| Write the numeric value after the star in the small rating | Value before the star | It must read naturally as "4.5 stars" |
| Add/hide stars or show values outside 0–5 | Keep the fixed 5-star, 0–5 scale | A variable scale destroys comparability |
| Wrap rating stars onto a second line on narrow viewports | Keep one line at full content width | Split stars break the reading of the scale |
| Restyle rating colors with mismatched stroke/fill, or convey state by color alone | Keep default colors with matching stroke and fill | Color-only state fails WCAG 1.4.1 (Use of color) |

---

## Machine rules

Canonical serialization per the usage-layer standard (section 6). All rules are pattern-derived: `evidence: recommended` (or `needs_validation` where flagged). **Per evidence policy 7.2, treat `error` severities as `warning` in a target DS until confirmed by observation or design-owner sign-off.** Component names in selectors are generic — map them to the target DS's actual component ids.

```yaml
# --- radio group ---
- id: CARD-RADGRP-001
  type: cardinality
  title: "Radio group has at least two options"
  selector: { component: radio-group }
  constraint: { op: min_count, element: option, value: 2 }
  rationale: "A radio picks one option from a set; with fewer than two there is no choice."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: THR-RADGRP-001
  type: threshold
  title: "More than five options switches to a select"
  selector: { component: radio-group }
  constraint: { op: switch_to, component: select, when: { options_count: ">5" } }
  rationale: "Too many visible options overwhelm scanning; a collapsed control scales better."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-RADGRP-001
  type: state-behavior
  title: "At most one radio selected at any time"
  selector: { component: radio-group }
  constraint: { op: expr, value: "count(selected) <= 1; selecting an option deselects the previous one" }
  rationale: "Mutual exclusion is the component's definition."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: BEH-RADGRP-002
  type: state-behavior
  title: "Radio preselection policy (project decision)"
  selector: { component: radio-group, context: { event: initial-load } }
  constraint: { op: one_of, value: [exactly-one-preselected, none-preselected] }
  exceptions:
    - "Preselect only when a safe default exists; none when the choice must be deliberate"
  rationale: "Reference systems diverge (A: always one preselected; B: none by default); the team policy must be applied consistently."
  severity: info
  evidence: needs_validation
  source_label: "design owner decision (divergent reference patterns)"

- id: BEH-RAD-001
  type: state-behavior
  title: "Selecting a radio never navigates"
  selector: { component: radio-button, context: { event: select } }
  constraint: { op: forbids, usage: "navigation to another view or URL" }
  rationale: "Radios capture state; navigation belongs to links and tabs."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-RADGRP-001
  type: placement
  title: "Radio groups stack vertically"
  selector: { component: radio-group }
  constraint: { op: equals, prop: orientation, value: vertical }
  exceptions:
    - "Reference system B permits horizontal as a compact variant; reference system A forbids it"
  rationale: "Vertical stacking keeps each label associated with its control and easy to scan."
  severity: warning
  evidence: needs_validation
  source_label: "design owner decision (divergent reference patterns)"

# --- selection groups / checkbox ---
- id: SUBST-SELGRP-001
  type: substitution
  title: "Multi-select requires checkboxes"
  selector: { component: selection-group, context: { max_selections: ">1" } }
  constraint: { op: forbids, component: [radio-button, switch] }
  alternatives: [checkbox]
  rationale: "Only checkboxes signal independent multiple selection."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: COMP-CHKGRP-001
  type: composition
  title: "Checkboxes are independent unless parent–child is declared"
  selector: { component: checkbox-group }
  constraint: { op: forbids, usage: "one checkbox changing the state of another without a declared parent-child relation" }
  rationale: "Independence is the checkbox contract; hidden coupling confuses users."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: BEH-CHK-001
  type: state-behavior
  title: "Parent checkbox indeterminate on partial child selection"
  selector: { component: checkbox, context: { role: parent } }
  constraint: { op: expr, value: "0 < selected(children) < count(children) => parent == indeterminate; parent checked => all children checked; parent unchecked => all unchecked" }
  rationale: "The indeterminate state truthfully reports partial selection."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: PAIR-SELGRP-001
  type: pairing
  title: "Deferred effect pairs with checkbox; immediate effect pairs with switch"
  selector: { component: [checkbox, switch] }
  constraint: { op: pairs, value: { deferred-via-submit: checkbox, immediate: switch } }
  exceptions:
    - "Filtering checkboxes in web listing/shopping views may apply results instantly"
  rationale: "Moment of effect is the deciding criterion between the two controls."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- switch ---
- id: PAIR-SW-001
  type: pairing
  title: "Switch never coexists with a submit button confirming its value"
  selector: { component: switch }
  constraint: { op: forbids, companion: submit-button }
  rationale: "A switch promises immediate effect; a submit step contradicts that contract."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CARD-SW-001
  type: cardinality
  title: "Switch has exactly two states"
  selector: { component: switch }
  constraint: { op: exact_count, element: state, value: 2 }
  rationale: "Non-binary options need a segmented control, radio group, or dropdown."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: BEH-SW-001
  type: state-behavior
  title: "Switch applies immediately, reversibly, without confirmation"
  selector: { component: switch, context: { event: toggle } }
  constraint: { op: forbids, companion: confirmation-dialog }
  rationale: "Actions needing confirmation (e.g., deletion) require a button flow, not a toggle."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: SUBST-SW-001
  type: substitution
  title: "Switch holds states, never one-shot actions"
  selector: { component: switch, context: { intent: one-shot-action } }
  constraint: { op: forbids, usage: "executing a point-in-time action (e.g., download)" }
  alternatives: [button]
  rationale: "Turning the switch off would not undo the action."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: COMP-SW-001
  type: composition
  title: "A switch never controls other switches"
  selector: { component: switch }
  constraint: { op: forbids, usage: "modifying the state of other switches (select-all pattern)" }
  alternatives: [checkbox]
  rationale: "Select-all belongs to nested checkboxes with an indeterminate parent."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SW-001
  type: content
  title: "Default-size switch requires a label"
  selector: { component: switch, props: { size: default } }
  constraint: { op: requires, element: label }
  exceptions:
    - "Small/compact size: label is optional"
  rationale: "The default size exists to show label and state text."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SW-002
  type: content
  title: "Switch state text: adjectives, three words max"
  selector: { component: switch, props: { slot: state-text } }
  constraint: { op: matches, formula: "{adjective}", max_words: 3 }
  rationale: "State text describes the resulting state, not the action (On/Off, not Enable/Disable)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: A11Y-SW-001
  type: accessibility
  title: "Small switch shows a checkmark when on"
  selector: { component: switch, props: { size: small }, context: { state: on } }
  constraint: { op: requires, element: checkmark-glyph }
  rationale: "Without label or state text, the glyph is the only state cue not relying on color alone."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- cross-family accessibility and content ---
- id: A11Y-SEL-001
  type: accessibility
  title: "Clicking the label toggles the control"
  selector: { component: [checkbox, radio-button, switch] }
  constraint: { op: requires, usage: "label programmatically associated and activating the control" }
  rationale: "Enlarges the interactive area and is an accessibility requirement."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: A11Y-SEL-002
  type: accessibility
  title: "Touch target includes the label; full row on mobile"
  selector: { component: [checkbox, radio-button], context: { platform: [mobile] } }
  constraint: { op: requires, usage: "tap target spanning the entire list cell/row" }
  rationale: "The bare control glyph is too small a target and frustrates users."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: A11Y-SEL-003
  type: accessibility
  title: "Keyboard contracts per control"
  selector: { component: [checkbox, radio-group, switch] }
  constraint: { op: expr, value: "checkbox: Tab navigates, Space toggles; radio-group: arrows move within group, Space selects; switch: Tab focuses, Enter or Space toggles" }
  rationale: "Keyboard users must operate every selection control without a pointer."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SEL-001
  type: content
  title: "Option labels under three words preferred"
  selector: { component: [checkbox, radio-button], props: { slot: label } }
  constraint: { op: max_words, value: 3 }
  rationale: "Short labels keep groups scannable; longer is tolerated where needed."
  severity: info
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: CONT-SEL-002
  type: content
  title: "Wrap long labels; never truncate"
  selector: { component: [checkbox, radio-button], props: { slot: label } }
  constraint: { op: forbids, usage: "label truncation; overflow must wrap to a second line" }
  rationale: "Truncation hides the meaning of the choice the user is making."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: PLACE-SEL-001
  type: placement
  title: "Control top-aligns with the first line of a wrapped label"
  selector: { component: [checkbox, radio-button], context: { label_lines: ">1" } }
  constraint: { op: align, value: "control aligned to first text line; text wraps below the control" }
  rationale: "Keeps the control visually attached to the start of its label."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SELGRP-001
  type: content
  title: "Group label in sentence case"
  selector: { component: [checkbox-group, radio-group], props: { slot: group-label } }
  constraint: { op: case, value: sentence }
  rationale: "Editorial convention."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-SELGRP-001
  type: placement
  title: "Minimum 32px spacing around selection groups in forms"
  selector: { component: [checkbox-group, radio-group], context: { scope: form } }
  constraint: { op: within, value: { min: 32, unit: px } }
  rationale: "Separates the group from adjacent form components; map to the target DS spacing token."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-SEL-002
  type: placement
  title: "Label sits to the right of the control (LTR)"
  selector: { component: [checkbox, radio-button], context: { direction: ltr } }
  constraint: { op: position, value: label-right-of-control }
  rationale: "Standard alignment convention; mirror in RTL."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

# --- segmented control ---
- id: CARD-SEG-001
  type: cardinality
  title: "Segmented control has 2–5 segments"
  selector: { component: segmented-control }
  constraint: { op: expr, value: "2 <= count(segments) <= 5" }
  exceptions:
    - "More than 5 options: switch to button-group or select"
  rationale: "The anatomy supports at most 5 segments and a choice needs at least 2."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-SEG-001
  type: state-behavior
  title: "Exactly one active segment at all times"
  selector: { component: segmented-control }
  constraint: { op: exact_count, element: active-segment, value: 1 }
  rationale: "Activating a segment deactivates the previous one; single selection is the definition."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: SUBST-SEG-001
  type: substitution
  title: "Yes/no binaries use a switch, not a segmented control"
  selector: { component: segmented-control, context: { options_semantics: yes-no } }
  constraint: { op: forbids, usage: "binary yes/no choice" }
  alternatives: [switch]
  rationale: "The switch is the more familiar control for binaries."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SEG-001
  type: content
  title: "Segment icons require text labels"
  selector: { component: segmented-control, props: { slot: segment } }
  constraint: { op: requires, element: text-label, when: { has_icon: true } }
  exceptions:
    - "Icon-only allowed when the icon is universally recognized across cultures"
  rationale: "Icons without text are not understood by all users."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-SEG-002
  type: state-behavior
  title: "Segment transition feedback"
  selector: { component: segmented-control, context: { event: select } }
  constraint: { op: expr, value: "active tile slides along the track to the new segment; dependent content below fades in/out" }
  rationale: "Motion connects the selection to the resulting view change."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- star rating ---
- id: CARD-STAR-001
  type: cardinality
  title: "Fixed 5-star, 0–5 scale"
  selector: { component: star-rating }
  constraint: { op: expr, value: "count(stars) == 5; value in [0, 5]; adding/hiding stars forbidden" }
  rationale: "A variable scale destroys comparability of ratings."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-STAR-001
  type: placement
  title: "Stars never wrap to a second line"
  selector: { component: star-rating }
  constraint: { op: max_lines, value: 1 }
  rationale: "Split stars break the reading of the scale."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-STAR-002
  type: placement
  title: "Interactive rating spans full width on narrow viewports"
  selector: { component: star-rating, variant: interactive, context: { breakpoint: { max: 599 } } }
  constraint: { op: equals, prop: width, value: full-content-width }
  rationale: "Generous star size encourages the user to rate."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-STAR-003
  type: placement
  title: "Numeric value precedes the star in the small descriptive rating"
  selector: { component: star-rating, variant: descriptive-small }
  constraint: { op: order, value: [numeric-value, star-icon] }
  rationale: "Reads naturally as 'X stars'."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PAIR-STAR-001
  type: pairing
  title: "Medium descriptive rating requires a heading"
  selector: { component: star-rating, variant: descriptive-medium }
  constraint: { op: requires, companion: heading }
  rationale: "Stars without context confuse users about what is being rated."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-STAR-001
  type: state-behavior
  title: "Hide descriptive rating when no rating exists"
  selector: { component: star-rating, variant: descriptive-medium, context: { rating: none } }
  constraint: { op: forbids, usage: "rendering empty stars to mean 'unrated'" }
  rationale: "Empty stars are read as a zero rating, not as absence of ratings."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-STAR-002
  type: state-behavior
  title: "Contiguous fill model for interactive rating"
  selector: { component: star-rating, variant: interactive }
  constraint: { op: expr, value: "tapping star N selects 1..N; tapping M < N deselects M+1..N; value editable until submitted via a final button" }
  rationale: "A contiguous fill matches the mental model of a bounded scale."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-STAR-003
  type: state-behavior
  title: "Descriptive rating is non-interactive"
  selector: { component: star-rating, variant: descriptive }
  constraint: { op: forbids, usage: "any interaction handler; purely visual" }
  rationale: "Input and display variants must never blur together."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: A11Y-STAR-001
  type: accessibility
  title: "Default rating colors; state never by color alone"
  selector: { component: star-rating }
  constraint: { op: expr, value: "stroke == fill; default colors kept; state not conveyed by color alone" }
  rationale: "Mismatched or custom colors can fail WCAG 1.4.1 (Use of color)."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
```

---

## Designer validation points

These items are **product intent**, not derivable from patterns. Mark them `needs_validation` with `source_label: "design owner decision"` and obtain sign-off before publishing or enforcing:

1. **Radio preselection policy.** Reference systems diverge (always one preselected vs none). Decide per product: preselect only with a safe default; never for deliberate/consequential choices. Apply one policy consistently.
2. **Radio horizontal orientation.** One reference forbids it, the other permits it as compact. The target DS must pick a stance; if permitted, define the maximum option count and label length.
3. **What counts as "immediate" vs "deferred".** Classifying a given screen as settings-like (switch) vs form-like (checkbox) — and whether a specific filtering UI qualifies for the instant-apply checkbox exception — is a flow-level product decision.
4. **What counts as binary and reversible.** Whether a given setting is truly yes/no, reversible, and confirmation-free (switch-eligible) versus consequential (button + confirmation) depends on product semantics, especially around data loss.
5. **Option-count thresholds.** The "> 5 options → select" and "2–5 segments" limits come from a single reference system; confirm or adjust against the target DS's documented limits before enforcing as errors.
6. **Spacing and breakpoint values.** The 32px form spacing and the ~600px narrow-viewport boundary are reference-system values; map them to the target DS's spacing tokens and breakpoint scale.
7. **Platform prevalence guidance.** "Switch is more common on mobile/tablet" is contextual observation, not a rule; validate against the product's actual platform mix.
8. **AI-presence labeling.** Whether AI labels exist and whether they anchor on the group label or individual labels applies only if the target DS defines an AI treatment.
9. **Rating scale and submission model.** The fixed 0–5 scale and the edit-until-submit behavior come from one reference system; confirm the product's rating scale, half-star support, and whether ratings submit instantly or via a button.
10. **Severity confirmation.** All `error`-severity machine rules above are pattern-derived; per the evidence policy they run as `warning` until the target DS confirms them by observation or owner decision.
