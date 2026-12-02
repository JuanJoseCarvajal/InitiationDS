# Usage playbook: pickers-steppers

Archetype playbook for components that let users **pick one value (or a range) from a bounded set**: numeric values, quantities, times, dates, and options from closed lists. Derived from two anonymized public design systems (**reference system A** and **reference system B**) following `training/usage-layer-patterns.md`. All guidance is pattern-derived unless re-observed in the target DS; see evidence notes in the machine rules and the validation points at the end.

---

## Scope

### Generic components covered

| Generic component | Picks | Typical aliases to map |
|---|---|---|
| Slider | One numeric value on a visible min–max track | range input, range control, track slider |
| Range slider | A min + max pair within a bounded range | dual slider, dual-handle slider, interval slider |
| Stepper | A small integer count via +/- buttons | number stepper, spin button, nudger, quantity selector, counter |
| Number input | A typed numeric value (escape component for sliders/steppers) | numeric field, spinbox with text entry |
| Time picker | A specific time or duration | time field, time input, clock picker, pinwheel |
| Date picker | An absolute date or date range | datepicker, calendar input, date field, date range picker |
| Calendar | The grid surface inside a date picker | month view, datepicker calendar |
| Select | One option from a closed list, natively rendered | native select, form select |
| Dropdown | One option from a closed list, custom-rendered | menu select, listbox, picker |
| Multiselect | Several options from a closed list | multi-select dropdown, filter dropdown, checkbox dropdown |
| Combo box | One option from a long/filterable list, optionally free text | autocomplete, typeahead, searchable select, editable dropdown |

Adjacent escape components referenced by this playbook (documented elsewhere): radio button group, segmented control, text input, button.

### How to recognize membership in an arbitrary DS

A component belongs to this archetype if **any** of the following hold:

- **By role:** it resolves to ARIA roles `slider`, `spinbutton`, `listbox`, `combobox`, or a grid of selectable dates; or it wraps a native `select`, `input[type=number|range|date|time]`.
- **By props:** it exposes bounded-value concepts (`min`, `max`, `step`, `value`/`range`), option-list concepts (`options`, `items` with single/multi selection), or temporal concepts (`format`, `minDate`, `timezone`).
- **By name:** its name matches the alias table above. Names like "menu" qualify only if the menu **selects a persistent value** rather than triggering actions — action menus belong to the actions archetype.
- **By interaction shape:** the user's output is a *value* that stays displayed in a field/control afterward, not a navigation or a command.

---

## Decision model

### Master question: what is the user picking?

1. **A numeric value or numeric range?**
   - Roughly **4–999 selectable positions** and the user benefits from seeing the whole range with live feedback (volume, brightness, price filter) → **slider** (two handles for a min/max pair → **range slider**).
   - A **small bounded integer count** adjusted one-by-one (passengers, item quantity; max ≤ 3 digits) → **stepper**.
   - A **huge or unbounded range** (order of ~1000+ positions), or precision typing is faster → **number input**.
   - **≤ 3 possible values** → **radio button group** or **segmented control** (show all options).
2. **A time?** → **time picker**. Mobile/touch: pinwheel or time-stepper variant; web/desktop: time text field + timezone select.
3. **A date?**
   - Absolute date the user knows from memory (birth date) → **date picker, simple-input variant** (or separate month/day/year inputs).
   - Date that needs context relative to other days (weekday, availability, proximity) → **date picker with calendar**; start + end → **range picker**.
   - *Relative* period ("yesterday", "last 30 days") → **select** with predefined options, not a date picker.
4. **An option from a closed list?**
   - Fewer than 3 options → **radio button group**.
   - Form-centric experience or mobile context → **select** (native rendering).
   - Filtering/sorting page content, custom styling, or in modals/side panels → **dropdown**.
   - Multiple selections (typically filters) → **multiselect**.
   - Very long list, or user may type a value not in the list → **combo box**.

### X vs Y comparison tables

**Select vs dropdown**

| Criterion | Select | Dropdown |
|---|---|---|
| Rendering | Browser-native | DS-styled |
| Best context | Form data entry; mobile | Filtering/sorting content; modals, panels |
| Multi-selection | No | Yes (multiselect variant) |

**Slider vs stepper**

| Criterion | Slider | Stepper |
|---|---|---|
| Value type | Continuous or many discrete values | Small whole-number count |
| Range size | Moderate to wide | Narrow, bounded, ≤ 3 digits |
| Feedback | Full range visible, live value | One increment per press |

**Continuous vs discrete slider**

| Criterion | Continuous | Discrete (segmented) |
|---|---|---|
| Range nature | Subjective; exact value secondary (volume) | Predefined concrete values |
| Precision need | Low | High — segments help users land on targets |

**Simple-input vs calendar date picker**

| Criterion | Simple input | Calendar |
|---|---|---|
| Date memorability | Known by heart (birth date) | Needs lookup |
| Relational context | Not needed | Weekday, proximity, availability matter |

**Dropdown vs combo box**

| Criterion | Dropdown | Combo box |
|---|---|---|
| List size | Moderate, known | Very long |
| Type-to-filter | No | Yes, real-time |
| Custom value | Not allowed | Optionally allowed |

**Date picker vs select (temporal data)**

| Criterion | Date picker | Select |
|---|---|---|
| Data type | Absolute date or date range | Relative, categorical periods ("last 30 days") |

**Select/dropdown vs radio button group**

| Criterion | Select/dropdown | Radio group |
|---|---|---|
| Option count | ≥ 3 | < 3 |
| Visibility | Collapsed, saves space | All options visible, fastest to scan |

### Convergent (strong) rules — both reference systems agree

- Slider is for choosing a value/range between a visible min and max.
- Time picker is the dedicated control for specific times and durations.
- Sliders support three equivalent input paths: drag handle, click track, keyboard.
- Field labels are concise (1–3 words).

---

## Variant and size selection

Criteria are stated against concepts; map them to whatever the target DS names its variants.

**Slider — track type**
- *Continuous:* subjective range where relative feel matters more than the exact number.
- *Discrete/segmented:* enumerated, predefined values the user must hit precisely.

**Slider — handle count**
- *One handle (default):* single value.
- *Two handles (range):* user-defined min and max inside a predefined range (price filter). Pair each handle with an editable number input when the DS supports it.

**Stepper**
- Single variant for counts; a dedicated *time-stepper* variant exists for time adjustment. Whole numbers only, constant increment, finite min/max.

**Time picker — platform mechanics**
- *Pinwheel (scrolling columns):* mobile touch; center row is the selected value.
- *Time stepper:* mobile; fine adjustment per time unit via +/- buttons.
- *Text field + timezone select:* web/desktop, where keyboard entry is faster.

**Date picker — variant**
- *Simple input (no calendar):* memorable dates. Consider separate month/day/year inputs when factors are captured individually.
- *Calendar picker:* relational context needed.
- *Range picker:* start + end dates; intermediate days visually highlighted.

**List pickers — variant**
- *Select default vs inline:* inline (borderless, lower visual weight) when several selects sit in one form and visual noise must drop.
- *Dropdown single vs multiselect vs combo box:* per the decision model above.

**Field-style axis (applies to select, dropdown, date picker fields)**
- *Default style (label outside/above the field):* productive moments; whitespace between fields.
- *Fluid style (label inside the field):* expressive moments, fluid forms, contained spaces.
- Reference these as the system-wide productive/expressive axis; do not invent a per-page criterion.

**Size axis (field-type components)**

| Size | Typical height | Use when |
|---|---|---|
| Small | 32 px / 2 rem | Dense or complex forms; restricted space |
| Medium (default) | 40 px / 2.5 rem | Most cases |
| Large | 48 px / 3 rem | Generous layout space |

Map to the target DS size tokens; the exact pixel values must be re-observed per system.

---

## Placement and layout

- Field label sits **outside and above** the field in default style; inside the field only in fluid style. Never mix positions within one style.
- Helper text sits **below** the field (select, dropdown, date picker).
- Date format appears **in parentheses next to the label or as helper text** — never only as placeholder.
- Slider: label above the track; min value at the left end, max at the right (LTR). In RTL the ends mirror with reading direction.
- Slider track ends may carry icons or labels representing the range ("Quiet"/"Loud"); long labels wrap to the next line and top-align with the value.
- Range/single slider may pair with editable number input(s) showing the live value (two inputs for a range: min and max).
- Stepper: decrement button left, value center, increment button right. The stepper grows to its container width; at full width the value truncates — treat truncation as a design smell.
- Web time picker composes two adjacent parts: time input + timezone selector; 12-hour systems add an AM/PM selector after hours/minutes.
- Calendar anatomy: header with month/year controls and previous/next arrows, weekday row, day grid.

---

## Content rules

- **Label:** 1–3 words, sentence case, instructive; no title case. The label names the field — it never substitutes for helper text.
- **Helper text:** assists the choice (constraints, format); placed below the field.
- **Date format:** stated in the label "(MM/DD/YYYY)" or helper text; placeholder alone is forbidden (it disappears on typing).
- **Time format:** 12-hour or 24-hour allowed; 12-hour **requires** an AM/PM control.
- **Option text:** brief and precise. Order alphabetically or in ascending numeric order when applicable; otherwise by frequency of use. Never arbitrary order.
- **Multiselect "select all" parent checkbox:** label "All" or "All + descriptor" ("All roles").
- **Slider min/max:** must reflect exactly what the user can actually select; track ends always carry value/label/icon references — never a bare track.
- **Stepper values:** whole numbers only; max ≤ 3 digits.
- **Select:** show a default value/option in the enabled state.

---

## Behavior and interaction conventions

**Slider**
- Three equivalent adjustment paths: drag the handle, click the track, focus the handle and use the keyboard (strong rule).
- The track section between min and handle renders filled/active (between handles for ranges).
- Live feedback: displayed value (and paired number input) updates in real time during drag.
- Keyboard: arrows adjust by one step; Shift+arrows by the step multiplier. Range sliders also accept direct typing in the paired numeric fields.

**Stepper**
- Left button decreases, right increases; constant integer increment across the range.
- Buttons inherit button states, but screen readers perceive **one single adjustable control** — focus ring wraps the whole component, not each button.

**Time picker**
- Pinwheel: scroll columns (hours, minutes, AM/PM); center row is selected. States: loading, enabled, focused, disabled.
- 24-hour values need no wrapping/truncation; time-stepper values truncate only at full device width.

**List pickers**
- Single-select dropdown: choosing an option **closes the menu** and the selection replaces the placeholder.
- Multiselect: menu **stays open** during selection; a tag/badge with the selected count appears in the field.
- Combo box: typing filters the list in real time to matches; custom values optionally accepted.
- Select keyboard contract: Space/Enter/Up/Down open the list; arrows navigate; Escape/Space/Enter close.
- Select states: enabled (with default value), hover, selected, focus, open, error (required empty or system error), warning (exception condition), disabled, read-only (reviewable, not editable).

**Calendar**
- Dates outside the allowed min/max render disabled (dimmed) and unselectable.
- Range picker: start date solid fill, intermediate days soft fill, end date outlined; two text fields mirror start and end.

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Use a slider for huge ranges (e.g., 1–1000) | Number input with keyboard entry | Drag precision collapses; users overshoot and get frustrated |
| Use a slider for tiny ranges (e.g., 1–3) | Radio group or segmented control | Visible options are faster to scan than a track |
| Use a discrete (segmented) slider for a subjective range like volume | Continuous slider | Segments add friction where the exact value doesn't matter |
| Ship a bare slider track with no labels/icons at the ends | Add range references (values, labels, icons) | Users can't tell what they control or which way the value grows |
| Write long, title-case slider labels | ≤ 3 words, sentence case | Long labels wrap and slow scanning |
| Allow decimals in a stepper | Integers only; slider or number input for fine values | Decimals multiply taps and signal the wrong component |
| Leave a stepper without a max | Define finite min and max | Unbounded counts allow absurd states and endless tapping |
| Let stepper values exceed 3 digits | Cap at 3 digits or switch to number input | Larger values truncate the display |
| Show the date format only via placeholder | Format in the label (parentheses) or helper text | Placeholders vanish on input and aren't persistently accessible |
| Offer 12-hour time without AM/PM | Always pair 12-hour format with an AM/PM control | The value is ambiguous without it |
| Nest a dropdown inside another dropdown | Flatten the hierarchy or split into steps/fields | Breaks keyboard navigation, accessibility, and the menu mental model |
| Use a styled dropdown in form-heavy or mobile experiences | Native select | Native controls are more usable in those contexts |
| Use a select with fewer than 3 options | Radio button group | All options visible beats opening a list |
| Force a select where multiple selection is needed | Multiselect dropdown | Select supports a single choice only |
| Use a date picker for relative periods ("last 30 days") | Select with predefined relative options | Relative periods are a closed categorical list, not a date |
| Order option lists arbitrarily | Alphabetical/numeric, else frequency of use | Predictable order speeds scanning |

---

## Machine rules

Canonical YAML per `usage-layer-patterns.md` §6. Selectors target generic component concepts — resolve them to the target DS's actual component/prop names. **All rules below are pattern-derived; per §7.2, `error`-severity rules run as `warning` in validators until the target DS confirms them (`observed` or owner sign-off).**

```yaml
- id: CONT-SLIDER-001
  type: content
  title: "Slider requires label and range references"
  selector: { component: slider }
  constraint: { op: requires, element: [label, range-end-references] }   # values, labels, or icons at track ends
  rationale: "Without context the user can't tell what they control or which way the value grows."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [content, context]

- id: CONT-SLIDER-002
  type: content
  title: "Slider label: max 3 words, sentence case"
  selector: { component: slider, props: { slot: label } }
  constraint: { op: matches, case: sentence, max_words: 3 }
  rationale: "Long or title-case labels slow scanning and force wrapping."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, microcopy]

- id: THR-SLIDER-001
  type: threshold
  title: "Huge ranges switch to number input"
  selector: { component: slider }
  constraint: { op: switch_to, component: number-input, when: { selectable_positions: ">=1000" } }   # (max-min)/step
  rationale: "Drag precision is insufficient over enormous ranges."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold, substitution]

- id: THR-SLIDER-002
  type: threshold
  title: "Tiny ranges switch to visible options"
  selector: { component: slider }
  constraint: { op: switch_to, component: [radio-group, segmented-control], when: { selectable_positions: "<=3" } }
  rationale: "With few values, fully visible options are faster and clearer than a track."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold, substitution]

- id: PLACE-SLIDER-001
  type: placement
  title: "Min at reading-start, max at reading-end; label above track"
  selector: { component: slider }
  constraint: { op: position, min: reading-start, max: reading-end, label: above-track, rtl: mirrored }
  rationale: "Track direction must follow reading direction."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (combined)"
  tags: [placement, rtl]

- id: COMP-SLIDER-001
  type: composition
  title: "Handle cardinality matches selection mode"
  selector: { component: slider }
  constraint: { op: pairs, map: { single-value: 1-handle, range-selection: 2-handles } }
  rationale: "Handle count defines the component's semantics."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [composition]

- id: BEH-SLIDER-001
  type: state-behavior
  title: "Track fills from min to handle"
  selector: { component: slider }
  constraint: { op: requires, pattern: "active fill between min and handle (between handles for range)" }
  rationale: "The fill communicates the selected magnitude at a glance."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [state]

- id: BEH-SLIDER-002
  type: state-behavior
  title: "Live value sync during drag"
  selector: { component: slider, context: { event: drag } }
  constraint: { op: requires, pattern: "displayed value and paired number input update in real time" }
  rationale: "Immediate feedback is the slider's core benefit."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (combined)"
  tags: [interaction, feedback]

- id: A11Y-SLIDER-001
  type: accessibility
  title: "Three equivalent input paths plus keyboard stepping"
  selector: { component: slider }
  constraint: { op: requires, pattern: "drag handle; click track; keyboard arrows = 1 step, Shift+arrows = step multiplier" }
  rationale: "Equivalent input paths guarantee accessibility and efficiency."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [a11y, keyboard]

- id: CONT-NUMSTEP-001
  type: content
  title: "Stepper values are integers with constant increment"
  selector: { component: stepper }
  constraint: { op: requires, pattern: "value, min, max, increment are integers; increment constant across range" }
  rationale: "Decimals or variable steps signal the range doesn't fit a stepper."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content]

- id: THR-NUMSTEP-001
  type: threshold
  title: "Stepper requires finite min and max"
  selector: { component: stepper }
  constraint: { op: requires, prop: [min, max] }
  rationale: "Unbounded steppers allow absurd states and endless tapping."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold]

- id: THR-NUMSTEP-002
  type: threshold
  title: "Stepper max ≤ 3 digits"
  selector: { component: stepper }
  constraint: { op: within, prop: max, max: 999 }
  autofix: "switch to number-input above 999"
  rationale: "Longer values truncate the display and signal the wrong component."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold, truncation]

- id: PLACE-NUMSTEP-001
  type: placement
  title: "Decrement left, value center, increment right"
  selector: { component: stepper }
  constraint: { op: position, decrement: left, value: center, increment: right }
  rationale: "Consistent directional convention for incremental controls."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [placement]

- id: A11Y-NUMSTEP-001
  type: accessibility
  title: "Stepper exposes one adjustable control to assistive tech"
  selector: { component: [stepper, time-picker-stepper] }
  constraint: { op: requires, pattern: "single adjustable control; focus ring wraps whole component, not each button" }
  rationale: "Avoids double focus stops and enables gesture-based adjustment."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [a11y, focus]

- id: CARD-SELECT-001
  type: cardinality
  title: "Select requires at least 3 options"
  selector: { component: select }
  constraint: { op: min_count, element: option, value: 3 }
  alternatives: [radio-group]
  rationale: "With fewer options, showing them all is faster."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [cardinality, substitution]

- id: CARD-DROPDOWN-001
  type: cardinality
  title: "Dropdown requires at least 2 options (3 recommended)"
  selector: { component: dropdown }
  constraint: { op: min_count, element: option, value: 2 }
  alternatives: [radio-group]
  rationale: "Hiding one or two options behind a menu adds needless friction."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [cardinality, substitution]

- id: SUBST-SELECT-001
  type: substitution
  title: "Select never multi-selects"
  selector: { component: select, context: { intent: multiple-selection } }
  constraint: { op: forbids, usage: "multiple selection" }
  alternatives: [multiselect]
  rationale: "Select supports a single choice only."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [substitution]

- id: COMP-DROPDOWN-001
  type: composition
  title: "No nested dropdowns"
  selector: { component: dropdown }
  constraint: { op: forbids, element: dropdown }   # within menu content
  rationale: "Nesting breaks keyboard navigation, accessibility, and the menu mental model."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition]

- id: BEH-DROPDOWN-001
  type: state-behavior
  title: "Single-select menu closes on selection"
  selector: { component: dropdown, props: { selection: single }, context: { event: option-selected } }
  constraint: { op: requires, pattern: "menu closes; selected text replaces placeholder" }
  rationale: "Canonical single-selection behavior."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [interaction]

- id: BEH-MULTISELECT-001
  type: state-behavior
  title: "Multiselect menu stays open; field shows count tag"
  selector: { component: multiselect, context: { event: option-selected } }
  constraint: { op: requires, pattern: "menu remains open during selection; selected-count tag in field" }
  rationale: "Closing per click would force reopening for every option."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [interaction]

- id: CONT-MULTISELECT-001
  type: content
  title: "Select-all checkbox labeled 'All' or 'All + descriptor'"
  selector: { component: multiselect, props: { slot: select-all-label } }
  constraint: { op: matches, formula: "All | All {descriptor}" }
  rationale: "Microcopy convention for global selection."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, microcopy]

- id: CONT-FIELD-001
  type: content
  title: "Field labels are 1–3 words"
  selector: { component: [select, dropdown, date-picker, slider], props: { slot: label } }
  constraint: { op: matches, min_words: 1, max_words: 3 }
  rationale: "Concise labels scan fast; helper text carries the assistance, not the label."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [content, microcopy]

- id: CONT-OPTIONS-001
  type: content
  title: "Deterministic option ordering"
  selector: { component: [select, dropdown, multiselect, combo-box] }
  constraint: { op: order, value: [alphabetical, numeric-ascending, frequency-of-use] }   # first applicable
  rationale: "Predictable order speeds scanning."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, ordering]

- id: DIM-FIELD-001
  type: dimension
  title: "Field heights limited to the system size scale"
  selector: { component: [select, dropdown, date-picker] }
  constraint: { op: one_of, prop: height, value: ["32px", "40px", "48px"] }   # map to target DS size tokens
  rationale: "Closed size scale keeps field rhythm consistent."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system); re-observe exact values per DS"
  tags: [dimension, size]

- id: PAIR-FIELD-001
  type: pairing
  title: "Label position pairs with field style"
  selector: { component: [select, dropdown, date-picker] }
  constraint: { op: pairs, map: { default-style: label-outside-above, fluid-style: label-inside } }
  rationale: "The productive/expressive style axis determines label position; mixing breaks the pattern."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [pairing, style-axis]

- id: CONT-DATE-001
  type: content
  title: "Date format never placeholder-only"
  selector: { component: date-picker }
  constraint: { op: requires, pattern: "format in label parentheses or helper text" }
  rationale: "Placeholders vanish on input and aren't persistently accessible."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, a11y]

- id: PAIR-TIME-001
  type: pairing
  title: "12-hour format requires AM/PM control"
  selector: { component: time-picker, props: { hour-cycle: 12 } }
  constraint: { op: requires, element: am-pm-selector }
  rationale: "A 12-hour value is ambiguous without AM/PM."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [pairing]

- id: BEH-CALENDAR-001
  type: state-behavior
  title: "Out-of-range dates disabled"
  selector: { component: date-picker, props: { surface: calendar } }
  constraint: { op: requires, pattern: "dates before min or after max render disabled and unselectable" }
  rationale: "Prevents invalid date selection at the source."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, validation]

- id: A11Y-SELECT-001
  type: accessibility
  title: "Select keyboard contract"
  selector: { component: select }
  constraint: { op: requires, pattern: "Space/Enter/Up/Down open; arrows navigate options; Escape/Space/Enter close" }
  rationale: "Mandatory keyboard contract for list pickers."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [a11y, keyboard]

- id: BEH-SELECT-001
  type: state-behavior
  title: "Enabled select shows a default value"
  selector: { component: select, context: { state: enabled } }
  constraint: { op: requires, element: default-value }
  rationale: "Avoids fields without a defined initial state."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state]

- id: BEH-COMBOBOX-001
  type: state-behavior
  title: "Combo box filters in real time"
  selector: { component: combo-box, context: { event: typing } }
  constraint: { op: requires, pattern: "list filters to matches in real time; custom value optionally accepted" }
  rationale: "Type-to-filter is the combo box's defining function."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [interaction]

- id: COMP-TIME-001
  type: composition
  title: "Web time picker composes time input + timezone selector"
  selector: { component: time-picker, context: { platform: [web, desktop] } }
  constraint: { op: requires, element: [time-input, timezone-selector] }
  rationale: "Declared anatomy of the web/default time picker in both references."
  severity: info
  evidence: recommended
  source_label: "reference systems A+B (combined)"
  tags: [composition]

- id: PLAT-TIME-001
  type: platform-context
  title: "Time picker mechanics follow platform"
  selector: { component: time-picker }
  constraint: { op: pairs, map: { mobile: [pinwheel, time-stepper], web-desktop: text-field-plus-selects } }
  rationale: "Optimal interaction differs: touch scrolling vs keyboard entry."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [platform]

- id: PAIR-SLIDER-001
  type: pairing
  title: "Track type pairs with data nature"
  selector: { component: slider }
  constraint: { op: pairs, map: { enumerated-values: discrete-track, subjective-range: continuous-track } }
  rationale: "Track type must match the nature of the data."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [pairing, variant]

- id: PLAT-LIST-001
  type: platform-context
  title: "Form/mobile contexts prefer native select"
  selector: { component: [dropdown, select], context: { platform: mobile } }   # or experience: form-centric
  constraint: { op: switch_to, component: select, when: { context: "form-centric or mobile" } }
  rationale: "Native browser controls are more usable in those contexts."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [platform, substitution]
```

---

## Designer validation points

These are **product-intent decisions** (`needs_validation`, "design owner decision") — never auto-resolve them from patterns:

1. **Slider switch thresholds in the actual data domain.** The ~1000-position upper bound and ≤3-position lower bound are heuristics; the design owner sets the real breakpoints per use case (price granularity, step size, unit).
2. **Stepper bounds.** Min/max are business rules (max passengers, stock limits), not DS facts — always confirm the actual limits and what happens at them.
3. **Productive vs expressive (default vs fluid) classification.** Which surfaces count as "expressive moments" is a product taxonomy decision; confirm before assigning field style.
4. **Native select vs styled dropdown policy.** Whether the target product accepts native rendering in forms/mobile, or mandates styled controls everywhere, is an owner decision that overrides the pattern preference.
5. **Date/time formats and locale policy.** 12 vs 24-hour, date format order, first day of week, timezone display, and RTL support scope are locale/product decisions; only the *pairing* rules (12h→AM/PM, format-not-placeholder-only) are pattern-fixed.
6. **Option ordering exceptions.** Frequency-of-use ordering requires real usage data or owner judgment; without it, default to alphabetical/numeric.
7. **Combo box free-text acceptance.** Whether custom values are valid input (and how they're validated/persisted) is a data-model decision.
8. **Calendar min/max and disabled-date logic.** Which dates are selectable encodes business rules (availability, cutoffs); the DS only guarantees the disabled rendering.
9. **Exact size-scale values.** The 32/40/48 px heights come from one reference system; re-observe the target DS's size tokens before enforcing `DIM-FIELD-001`.
10. **Runtime/AT behavior.** Screen-reader single-control exposure (steppers), focus order, and live value announcement require runtime/accessibility validation in the target implementation.
