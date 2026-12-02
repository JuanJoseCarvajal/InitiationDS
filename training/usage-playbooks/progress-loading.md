# Usage playbook: progress-loading

Archetype playbook for components that **communicate that a wait is happening and, when possible, how much of it remains**: linear and circular progress indicators, spinners, countdown pills, step trackers, and content placeholders. Derived from two anonymized public design systems (**reference system A** and **reference system B**) following `training/usage-layer-patterns.md`. All guidance is pattern-derived unless re-observed in the target DS; see evidence notes in the machine rules and the validation points at the end.

---

## Scope

### Generic components covered

| Generic component | Communicates | Typical aliases to map |
|---|---|---|
| Progress bar | Linear advance of a system-driven process (quantified or not) | linear progress, loading bar, determinate/indeterminate bar |
| Progress circle | Single-step advance in a circular form | activity ring, circular progress, radial progress |
| Spinner | Activity of an unknown-duration, single-step process | loader, activity indicator, busy indicator, throbber |
| Progress pill | A live process value (typically a countdown) inside the indicator | countdown ring, timer pill, count badge |
| Stepper | Position within a linear, multi-step, user-driven flow | wizard, step tracker, progress tracker, flow steps |
| Skeleton | The shape of content that has not loaded yet | shimmer, placeholder loader, ghost UI, content placeholder |

Adjacent escape components referenced by this playbook (documented elsewhere): inline notification/toast, empty state, error message, button.

### How to recognize membership in an arbitrary DS

A component belongs to this archetype if **any** of the following hold:

- **By role:** it resolves to ARIA roles `progressbar` or `status`, or it renders an animated busy/activity affordance; a stepper resolves to a labeled sequential `list`/`navigation` of step states.
- **By props:** it exposes progress concepts (`value`/`percent`/`min`/`max`, `indeterminate`, `count`), step concepts (`steps`, `currentStep`, per-step `status`), or placeholder concepts (`loading`, `shimmer`, `skeleton`).
- **By name:** its name matches the alias table above. A "tracker" or "wizard" qualifies only if it represents **progress through a process**, not generic navigation.
- **By role in a flow:** the component appears **while the user waits** (system process) or **while the user advances** (multi-step task), and disappears or resolves once the wait/flow ends. Persistent chrome is not part of this archetype.

---

## Decision model

### Master question: what is being waited on, and who advances it?

1. **The system advances the process; the user only observes** (download, upload, install, save, send).
   - Advance is **quantifiable** (percent or x/y count), or the wait is **known and long** → **progress bar, determinate**.
   - Wait is **long but unmeasurable** → **progress bar, indeterminate**.
   - The process has **a few discrete system stages** that fit legibly → **progress bar, stepped**.
   - It is a **single-step** process and horizontal space is scarce → **progress circle** (determinate if the wait is known, indeterminate/**spinner** if not; **pill** if the value belongs inside, e.g. a countdown).
   - The expected wait is **short**, up to ~5 s → no bar (it adds noise without information). Use the wait bands below: up to 3 s, no standalone indicator (an inline loading state on the triggering control is enough); over 3 s and up to ~5 s, a **spinner**.
   - **Wait bands (the one criterion for spinner versus bar, shared with the feedback-status playbook):** expected wait ≤ 3 s → no standalone indicator; over 3 s and ≤ ~5 s → spinner; over ~5 s → progress bar or circle. A content load triggered by an explicit user action keeps the spinner past 3 s however long it runs; the ~5 s cutoff to a bar applies only to a process the system advances.
2. **The user advances the process through sequential, validatable steps** (long form, checkout, onboarding, account creation).
   - **3 or more** linear steps, fixed count, fixed order → **stepper**.
   - Fewer than 3 steps, or automatic/system-driven → **progress bar**, not a stepper.
3. **Content is about to appear on screen** (information that expands or is revealed).
   - **First load**, predictable shape, short wait (often with cached parts the user can already read) → **skeleton**.
   - A **later load triggered by an explicit user action** (submit, refresh, open) → **spinner**, not a skeleton.

### X vs Y comparison tables

**Progress bar vs progress circle**

| Criterion | Progress bar | Progress circle |
|---|---|---|
| Number of steps | Multi-step friendly | Single step only |
| Shape semantics | Clear start and end (linear) | Continuous; no marked start/end |
| Placement | Edges of surfaces | Centered in a container |
| Constrained space | Use when vertical space is scarce | Use when horizontal space is scarce |

**Determinate vs indeterminate (either indicator)**

| Criterion | Determinate | Indeterminate |
|---|---|---|
| Wait known? | Yes | No |
| Advance quantifiable? | Yes (percent / count) | No |
| Typical duration | Longer; user needs "how much left" | Shorter; only "activity is happening" |

**Skeleton vs spinner**

| Criterion | Skeleton | Spinner |
|---|---|---|
| Moment | First content load | Later load after an action |
| Trigger | Page/view appearing | Explicit user action (submit, refresh, open) |
| Content shape | Predictable, previewable | Unknown or irrelevant |

**Progress bar vs stepper**

| Criterion | Progress bar | Stepper |
|---|---|---|
| Who advances | The system (user observes) | The user (manual actions) |
| Feedback granularity | Overall completion | Per-step status + global position |
| Validation | None | Per-step validation gates advance |

**Stepped bar vs determinate bar**

| Criterion | Stepped bar | Determinate (continuous) bar |
|---|---|---|
| Stages | Few discrete stages | Many stages or continuous |
| Space | Enough for legible segments | Tight; segments would be too small |

### Decision tree (textual)

- Is something **loading content onto the screen**?
  - First load, predictable shape → **skeleton**.
  - Load after a user action → **spinner**.
- Else a **process** is running. Does the **user** advance it through steps?
  - Yes, **≥3** fixed, ordered, validatable steps → **stepper**.
  - Yes, but <3 steps or free order → **progress bar** (or other navigation; a stepper is invalid here).
- Else the **system** advances it. How long is the expected wait?
  - **≤ 3 s** → no standalone indicator (inline loading on the triggering control).
  - **Over 3 s and ≤ ~5 s** → **spinner**.
  - **Over ~5 s** → progress indicator. **Single step + tight horizontal space** → **progress circle**; otherwise → **progress bar**.
    - Quantifiable advance or known wait → **determinate**; unknown → **indeterminate**; few discrete fitting stages → **stepped**.
    - Value belongs inside the indicator (countdown) → **progress pill**.

---

## Variant and size selection

Criteria are written against generic concepts. Map each to the target DS's real variant/prop names.

### Behavior mode (bar and circle)

| Mode | Use when |
|---|---|
| Determinate | The wait is known or advance is quantifiable (percent 0–100 or a count). Typically longer waits where the user needs "how much is left". |
| Indeterminate (spinner) | Duration is unknown and advance can't be quantified. The indicator pulses, loops, or spins only to signal activity. |
| Stepped (segmented bar) | A system task has a few discrete stages and each segment fits legibly. Degrade to a continuous determinate bar when stages are many or space is tight. |

**Hard rule:** if advance is measurable, the variant must be determinate — never hide available progress behind an indeterminate animation.

### Shape selection

| Choice | Use when |
|---|---|
| Bar | Multi-step process, placement on a surface edge, or vertical space is scarce. |
| Circle | Single-step process, centered placement, or horizontal space is scarce. |
| Pill (circle subvariant) | The label must live inside the indicator — typically a countdown showing time remaining. |

### Size (bar)

| Size | Use when |
|---|---|
| Large (taller track) | Wide, page-level areas. |
| Small (thinner track) | Constrained spaces: cards, data tables, side panels. |

### Stepper orientation

| Orientation | Use when |
|---|---|
| Vertical | Recommended default for legibility; ideal in side panels and narrow surfaces. |
| Horizontal | Header of full-page forms, above the content. |

### Stepper interactivity

| Mode | Use when |
|---|---|
| View-only (default) | The user does not need to jump between steps; the component only informs. |
| Interactive (opt-in) | The user may return to earlier steps; enables click on the step label container and left/right keyboard navigation. |

### Stepper marker (leading artwork)

| Choice | Use when |
|---|---|
| None | A continuous connector line is wanted with no visible milestone — use the dedicated "no artwork" variant; never hide the marker manually. |
| Smallest size (x-small) | Only for circle/square milestone shapes; other icons get crossed by the connector lines at this size. |

---

## Placement and layout

- **Placement signals scope** (family-wide rule). The indicator's position tells the user what is loading: top or center of the page → the whole page; edge or center of a sheet → the sheet's content; edge of a card or image → that card. Keep position and scope in sync.
- **Bars sit best on surface edges:** top of the screen, bottom edge of a sheet header, edge of a card or image, or inline inside a list item.
- **Circles sit best centered** inside their container: within buttons and inputs, sheets, tables, and full screens.
- **Choose by axis:** pick a bar when vertical space is scarce; pick a circle when horizontal space is scarce.
- **Bar width:** minimum ~48 px so the track stays legible. In page-level layouts cap at roughly 6 grid columns and never span the full viewport width. **Divergence reconciled by container context:** inside bounded containers (cards, sheets) the bar fills its container; at page level it is capped to ~6 columns.
- **Stepper placement:** full page (horizontal, above the form), inside a modal, a side panel, or a narrow surface (use vertical orientation in narrow panels).
- **Label position:** the optional bar/circle label sits below the indicator; in the pill variant the value sits inside the track.

---

## Content rules

- **Process label is contextual, never generic.** Explain *why* the user is waiting (e.g., "Finding a driver…") instead of a bare "Loading…".
- **A process label is always required for bars** for accessibility, even when hidden visually.
- **Bar labels are short:** about three words or fewer; longer copy wraps to the next line rather than truncating.
- **Helper text quantifies advance:** percent ("67%") or a count ("42/256 items").
- **Stepper step labels** are 1–2 words following a verb + noun pattern (e.g., "Configure access", "Define endpoints"); numbering steps is optional but helps.
- **Stepper step helper text** is reserved for two uses only: marking a step "Optional", or showing a validation error message.
- **Pill content is the live process value** (e.g., the countdown's remaining time), rendered inside the track.
- **On completion, communicate the result:** final content, a success message, an empty state, or an error message as appropriate — the indicator never just vanishes.

---

## Behavior and interaction conventions

- **Indicators are transient.** They appear when the process starts and are removed when it completes; they are not persistent UI.
- **Keep the animation moving** while the process is active, so the app never looks frozen (bar and circle).
- **Completion hands off with a fade-in** (~500 ms, linear): the final content, success, empty, or error state replaces the indicator.
- **Bar motion by mode:** indeterminate pulses or loops a moving segment; determinate fills start-to-end; stepped fills/pulses per segment. Enter/exit transitions ~500 ms with quintic easing.
- **Circle direction encodes meaning:** a determinate circle fills clockwise for forward progress and counter-clockwise when acting as a countdown.
- **Bar terminal states:** active = animated track in the progress color; success = full track with a check; error = full track in the error color with a failure icon, **paired with an inline notification** that explains the failure.
- **Stepper per-step states:** completed (check + active connector), current (partially filled marker), not started (empty marker + inactive connector), error (X marker, error indicator), disabled (no interaction).
- **Validate before advancing:** validate the current step's input where possible; invalid input shows an error state with an inline message and **disables later steps until it is resolved**.
- **Stepper interaction is opt-in:** view-only by default; the interactive variant allows clicking anywhere in the step label container and left/right arrow-key navigation.
- **Skeleton lifecycle:** appears before first load, shimmers diagonally at 45° (top-left to bottom-right, ~1000 ms cycle, quintic easing), and is replaced when content arrives; if the load fails, a context-appropriate error message takes its place.
- **One indicator per process group:** show a single indicator for the whole process, not one per granular subtask.
- **One shape per flow:** do not alternate bars and circles within the same flow — it suggests different processes.

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Use an indeterminate (pulsing) bar when progress is known and measurable | Determinate bar filling 0→100% | Hiding available progress wastes information the user wants |
| Use a stepped bar with so many stages the segments are tiny | Continuous determinate bar | Illegible segments communicate less than a single fill |
| Stretch the bar to the full viewport width | Cap at ~6 grid columns (min ~48 px) in page layouts | Edge-to-edge tracks read as page chrome and lose meaning |
| Show an error bar in isolation | Pair the error bar with an inline notification | A red track alone explains neither the failure nor the fix |
| Use an indeterminate spinner when the remaining time is known (a countdown) | Determinate circle or pill; counter-clockwise for countdowns | The user is denied the time information that exists |
| Place an indicator on every granular subtask of one process | A single indicator for the whole process | Multiple indicators obscure whether it is the same process |
| Alternate bar and circle within one flow | Pick one shape and keep it through the flow | Shape changes imply a different process to the user |
| Label the wait with a generic "Loading…" | Contextual microcopy explaining what is happening | Context reduces uncertainty and frustration |
| Let the animation stall while the process is still active | Keep the indicator moving continuously | A static indicator makes the app look frozen |
| Hide a step marker manually to fake a continuous line | Use the "no marker" variant | The dedicated variant connects lines correctly and is recolorable |
| Use arbitrary icons at the smallest marker size | Reserve x-small for circle/square shapes | Connector lines cross any other icon at that size |
| Use a stepper for <3 steps, free order, or a conditional step count | Progress bar for <3/automatic; other navigation for free order | Below 3 steps it gives no orientation; unstable/free order breaks its semantics |
| Reuse the skeleton for repeat loads triggered by user actions | Skeleton for first load; spinner after an action | Skeletons are first-load affordances, not post-action feedback |
| End the process with no completion feedback (the indicator just disappears) | Show success, final content, empty state, or error with a fade-in | The user needs confirmation that the wait ended |

---

## Machine rules

Canonical YAML per `usage-layer-patterns.md` §6. Selectors target generic component concepts — resolve them to the target DS's actual component/prop names. **All rules below are pattern-derived; per §7.2, `error`-severity rules run as `warning` in validators until the target DS confirms them (`observed` or owner sign-off).**

```yaml
- id: STATE-PROGRESS-001
  type: state-behavior
  title: "Determinate when advance is measurable"
  selector: { component: [progress-bar, progress-circle] }
  constraint: { op: requires, pattern: "variant=determinate when percent or count is known" }
  rationale: "Hiding available progress behind an indeterminate animation degrades the wait."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [state, behavior-mode]

- id: STATE-PROGRESS-002
  type: state-behavior
  title: "Indeterminate only when advance is unknown"
  selector: { component: [progress-bar, progress-circle] }
  constraint: { op: forbids, usage: "indeterminate variant when advance can be quantified" }
  rationale: "Indeterminate is the logical complement of determinate-when-measurable."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [state, behavior-mode]

- id: THR-BAR-001
  type: threshold
  title: "Waits of 3 to 5 seconds use a spinner, not a bar"
  selector: { component: progress-bar }
  constraint: { op: switch_to, component: spinner, when: { expected_wait: ">3s and <=5s" } }
  exceptions:
    - "expected wait <=3s: no standalone indicator (THR-LOADING-040 sets the 3 s floor)"
  rationale: "Up to ~5 s a bar adds noise without useful information; up to 3 s even a spinner flickers."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold, substitution]

- id: DIM-BAR-001
  type: dimension
  title: "Bar minimum width"
  selector: { component: progress-bar }
  constraint: { op: expr, expr: "track_width >= 48px" }
  rationale: "Below the floor the track is not legible."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [dimension, placement]

- id: PLACE-BAR-001
  type: placement
  title: "Page-level bar width cap"
  selector: { component: progress-bar, context: { scope: screen } }
  constraint: { op: expr, expr: "width <= 6 grid columns and width < viewport_width" }
  exceptions:
    - "inside bounded containers (card, sheet): bar fills its container"
  rationale: "Edge-to-edge tracks read as page chrome and lose their scope meaning."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (divergent; reconciled by container context)"
  tags: [placement, width]

- id: PLACE-BAR-002
  type: placement
  title: "Bar size by container density"
  selector: { component: progress-bar }
  constraint: { op: pairs, map: { card-table-panel: small-track, wide-page-area: large-track } }
  rationale: "Track weight should follow the density of its container."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [placement, size]

- id: PLACE-PROGRESS-001
  type: placement
  title: "Placement matches loading scope"
  selector: { component: [progress-bar, progress-circle] }
  constraint: { op: position, map: { page: top-or-center-of-page, sheet: edge-or-center-of-sheet, card: edge-of-card } }
  rationale: "Position is the signal that tells the user what is loading."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [placement, scope]

- id: THR-BAR-002
  type: threshold
  title: "Stepped bar requires legible segments"
  selector: { component: progress-bar, props: { mode: stepped } }
  constraint: { op: switch_to, component: progress-bar, when: { segments_illegible: true } }   # degrade to continuous determinate
  rationale: "Too many tiny segments communicate less than a single continuous fill."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [threshold]

- id: CARD-PROGRESS-001
  type: cardinality
  title: "One indicator per process group"
  selector: { component: [progress-bar, progress-circle], context: { scope: process } }
  constraint: { op: max_count, value: 1 }
  rationale: "Progress is communicated over the whole process, not each granular subtask."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [cardinality]

- id: COMP-PROGRESS-001
  type: composition
  title: "One indicator shape per flow"
  selector: { component: [progress-bar, progress-circle], context: { scope: flow } }
  constraint: { op: forbids, pattern: "mixing bar and circle indicators within one flow" }
  rationale: "Alternating shapes implies different processes to the user."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, consistency]

- id: CONT-BAR-001
  type: content
  title: "Bar label: max 3 words, wraps not truncates"
  selector: { component: progress-bar, props: { slot: label } }
  constraint: { op: max_words, value: 3 }   # longer copy wraps to next line
  rationale: "Short labels keep the wait scannable."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, microcopy]

- id: CONT-PROGRESS-001
  type: content
  title: "No generic loading copy"
  selector: { component: [progress-bar, progress-circle], props: { slot: label } }
  constraint: { op: forbids, pattern: "generic 'Loading…' or equivalent; must describe the process" }
  rationale: "Contextual microcopy explains the wait and reduces frustration."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, microcopy]

- id: A11Y-BAR-001
  type: accessibility
  title: "Bar requires a process label"
  selector: { component: progress-bar }
  constraint: { op: requires, element: process-label }   # may be visually hidden, must exist in a11y tree
  rationale: "Screen readers must announce which process is running."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [accessibility, content]

- id: CONT-PILL-001
  type: content
  title: "Pill label renders inside the track"
  selector: { component: progress-pill, props: { slot: label } }
  constraint: { op: position, value: inside-track }   # bar/circle labels render below
  rationale: "The pill anatomy integrates the live value at its center."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, anatomy]

- id: BEH-CIRCLE-001
  type: state-behavior
  title: "Determinate circle direction encodes semantics"
  selector: { component: progress-circle, props: { mode: determinate } }
  constraint: { op: pairs, map: { forward-progress: clockwise, countdown: counter-clockwise } }
  rationale: "Fill direction codes forward progress versus countdown."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [interaction, direction]

- id: PAIR-BAR-001
  type: pairing
  title: "Error bar pairs with an inline notification"
  selector: { component: progress-bar, context: { status: error } }
  constraint: { op: requires, companion: inline-notification }
  rationale: "A red track alone explains neither the failure nor the corrective action."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [pairing, error]

- id: STATE-PROGRESS-003
  type: state-behavior
  title: "Completion feedback required"
  selector: { component: [progress-bar, progress-circle, skeleton] }
  constraint: { op: requires, pattern: "terminal state (content | success | empty | error) fades in ~500ms linear on completion" }
  rationale: "A process must not end without confirmation to the user."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [state, completion]

- id: STATE-PROGRESS-004
  type: state-behavior
  title: "Animation runs while active"
  selector: { component: [progress-bar, progress-circle], context: { status: active } }
  constraint: { op: requires, pattern: "animation does not stall" }
  rationale: "A static indicator makes the app look frozen."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, motion]

- id: STATE-PROGRESS-005
  type: state-behavior
  title: "Indicators are transient"
  selector: { component: [progress-bar, progress-circle, skeleton] }
  constraint: { op: forbids, pattern: "indicator persists in the view after the terminal state" }
  rationale: "Progress indicators are transient by definition; they must be removed on completion."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, lifecycle]

- id: CARD-STEPNAV-001
  type: cardinality
  title: "Stepper minimum three steps"
  selector: { component: stepper }
  constraint: { op: min_count, value: 3 }   # steps.count >= 3
  rationale: "Below 3 steps the component gives no orientation."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [cardinality]

- id: COMP-STEPNAV-001
  type: composition
  title: "Stepper models linear order only"
  selector: { component: stepper }
  constraint: { op: forbids, usage: "free-order flows; steps must complete in a fixed sequence" }
  rationale: "An arbitrary order breaks the stepper's progress semantics."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, order]

- id: COMP-STEPNAV-002
  type: composition
  title: "Stepper step count is static"
  selector: { component: stepper }
  constraint: { op: forbids, pattern: "total step count changing via conditional logic during the flow" }
  rationale: "An unstable total invalidates the 'how many steps remain' promise."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, cardinality]

- id: CONT-STEPNAV-001
  type: content
  title: "Step label: 1–2 words, verb + noun"
  selector: { component: stepper, props: { slot: step-label } }
  constraint: { op: matches, formula: "{verb} {noun}", max_words: 2 }
  rationale: "Verb+noun keeps steps scannable."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content, microcopy]

- id: CONT-STEPNAV-002
  type: content
  title: "Step helper text scope"
  selector: { component: stepper, props: { slot: step-helper-text } }
  constraint: { op: one_of, value: ["optional marker", "validation error message"] }
  rationale: "Helper text is restricted to those two meanings."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content]

- id: STATE-STEPNAV-001
  type: state-behavior
  title: "Step error blocks following steps"
  selector: { component: stepper, context: { step_status: error } }
  constraint: { op: requires, pattern: "later steps disabled until resolved; error shows X marker and inline message" }
  rationale: "Per-step validation guarantees correct data before advancing."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, validation]

- id: STATE-STEPNAV-002
  type: state-behavior
  title: "Validate before advance"
  selector: { component: stepper, context: { event: advance } }
  constraint: { op: requires, pattern: "validate current-step input before enabling advance, where possible" }
  rationale: "Prevents carrying errors into later steps."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [interaction, validation]

- id: STATE-STEPNAV-003
  type: state-behavior
  title: "Stepper view-only by default"
  selector: { component: stepper }
  constraint: { op: equals, value: "interactivity is opt-in; default is view-only" }
  rationale: "Step navigation is an added capability, not the base behavior."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, interactivity]

- id: A11Y-STEPNAV-001
  type: accessibility
  title: "Interactive stepper keyboard + click contract"
  selector: { component: stepper, props: { interactive: true } }
  constraint: { op: requires, pattern: "left/right arrow navigation and click across the full step-label container" }
  rationale: "Interaction must work for keyboard and screen-reader users."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [accessibility, interaction]

- id: COMP-STEPNAV-003
  type: composition
  title: "x-small marker shape restriction"
  selector: { component: stepper, props: { marker_size: x-small } }
  constraint: { op: one_of, value: [circle, square] }   # other icons forbidden at this size
  rationale: "Connector lines visually cross any other icon at that size."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, anatomy]

- id: COMP-SKELETON-001
  type: composition
  title: "Skeleton requires both parts"
  selector: { component: skeleton }
  constraint: { op: requires, element: [content-shape-container, shimmer-fill] }
  rationale: "Both the content-shaped container and the shimmering fill are mandatory anatomy."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, anatomy]

- id: STATE-SKELETON-001
  type: state-behavior
  title: "Skeleton for first load only"
  selector: { component: skeleton }
  constraint: { op: forbids, usage: "post-action loads (use spinner instead)" }
  rationale: "Skeletons distinguish first load from post-action feedback."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state, substitution]

- id: STATE-SKELETON-002
  type: state-behavior
  title: "Shimmer direction and timing"
  selector: { component: skeleton }
  constraint: { op: within, pattern: "45° diagonal top-left→bottom-right shimmer", cycle: ~1000ms }
  rationale: "Consistent motion across skeletons."
  severity: info
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [state, motion]
```

---

## Designer validation points

These are **product-intent decisions** (`needs_validation`, "design owner decision") — never auto-resolve them from patterns:

1. **The 3 s and ~5 s wait bands.** The 3 s floor (no indicator below it) and the ~5 s cutoff between "show a spinner" and "show a bar" are perceived-performance heuristics from one reference system; the design owner sets the real thresholds per process and platform. `THR-BAR-001` here and `THR-LOADING-040` in the feedback-status playbook must keep the same two numbers.
2. **Whether a process is measurable.** Whether progress can be expressed as percent or count (versus genuinely unknown) is an engineering/product fact that decides determinate vs indeterminate — confirm before enforcing `STATE-PROGRESS-001/002`.
3. **Who advances the process.** System-driven vs user-driven (and therefore bar vs stepper) depends on the actual flow design; confirm before routing.
4. **Step count, order, and stability.** That a flow has ≥3 fixed, ordered, non-conditional steps is a flow-design decision, not a DS fact — confirm before choosing a stepper over a bar.
5. **Per-step validation rules.** What makes a step valid and which later steps it gates are business rules; the DS only guarantees the error rendering and disabled state.
6. **Stepped-bar stage legibility.** Whether the discrete stages fit as legible segments depends on real content and viewport; confirm before using the stepped variant.
7. **Exact size/width/grid values.** The ~48 px floor, ~6-column cap, and track sizes come from one reference system — re-observe the target DS's tokens and grid before enforcing `DIM-BAR-001` / `PLACE-BAR-001`.
8. **Motion specs.** The ~500 ms transitions, easing curves, and ~1000 ms shimmer cycle require runtime validation against the target DS's motion tokens.
9. **Runtime/AT behavior.** Keyboard navigation and click targets for interactive steppers, screen-reader announcement of the process label, and live progress updates require runtime/accessibility validation in the target implementation.
10. **Completion handoff content.** Which terminal state applies (content, success, empty, or error) and its copy are product decisions; the DS only guarantees the transient-to-terminal transition.
