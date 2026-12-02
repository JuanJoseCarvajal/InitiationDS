# Usage playbook: overlays

Archetype playbook for the **overlays** family — the layered surfaces that float above the page to reveal contextual content, interrupt for a decision, or host a self-contained task. Derived from convergent patterns in two anonymized public design systems (**reference system A** and **reference system B**), generalized so a writer or validator agent can apply them to components of any target design system. All guidance below is pattern-derived: rules converging in both systems carry the strongest weight; single-system rules and divergences are flagged. Follow `training/usage-layer-patterns.md` for voice, formulas, and evidence handling.

---

## Scope

Generic component roles covered by this archetype:

| Generic role | Typical purpose | Common alternative names to map |
|---|---|---|
| tooltip | Brief, non-essential supplementary text revealed on hover or focus | hint, hovercard (text-only), info tip |
| toggletip | Click-opened tip that can hold interactive content | interactive tip, click tooltip, info popover (small) |
| popover | On-demand contextual layer anchored to a trigger; holds rich/interactive content | popout, coachmark, instructional callout, spotlight tour step |
| modal | Centered surface that blocks the page until resolved | dialog, modal dialog, alert dialog |
| full-screen modal | Full-viewport surface for a self-contained branch task | full-screen dialog, full-screen cover, takeover, page sheet |
| drawer | Side-anchored panel that slides in and persists until dismissed | side panel, side sheet, flyout, panel |
| sheet | Edge-anchored surface complementing the content behind it | bottom sheet, side sheet, action sheet, tray |
| Adjacent (referenced as alternatives) | toast/snackbar, banner, inline message, helper text | — |

**Recognition heuristics for an arbitrary DS.** A component belongs to this family when any of the following hold:

- **By name:** matches or aliases any role above (use the alternative-names column; several systems publish alias lists in component headers — replicate that mapping for findability).
- **By props:** exposes an anchor/trigger relationship (`anchor`, `triggerRef`, `target`, `placement`), an open/dismiss lifecycle (`open`, `onDismiss`, `dismissible`), a layered presentation flag (`modal`, `overlay`, `backdrop`, `scrim`), a pointer/tip control (`tip`, `caret`, `arrow`, `pointer`), or expand/snap behavior (`snapPoints`, `expandable`, `grabber`).
- **By role/semantics:** renders on a layer above the page (z-stacked, portal-rendered), optionally with a scrim; its job is to *surface secondary content or trap attention temporarily*, not to occupy a fixed slot in the page flow.

**Exclusion test:** if the surface is part of the persistent page layout (header, sidebar that never dismisses) it is navigation, not an overlay. If it auto-dismisses to confirm the result of an action, it is a toast/snackbar (feedback family), not an overlay. If it sits inline in the document flow with no anchor or layer, it is an inline message or accordion, not an overlay.

**The family is a layering primitive.** Reference system B treats the popover as the base primitive on which tooltip, overflow menu, and dropdown menu are built. When documenting an arbitrary DS, look for this shared foundation: unifying positioning, dismissal, and layering across the family is the recommended mental model.

---

## Decision model

The overlays family spans a spectrum from **least interruptive** (tooltip) to **most interruptive** (modal). The single most useful triage tool both systems encode is a question-routed table that walks content intent and routes to a component. Reproduce it on the pattern page; each component page carries only its local branch.

### Decision tree (textual)

1. **Is the content critical to completing the task, or is input required to proceed?** → a blocking surface (**modal**, or **full-screen modal** for longer self-contained tasks). Never bury essential content in a tooltip, toggletip, or popover. Stop.
2. **Is the message feedback about the result of a user action?** → toast/snackbar, not an overlay. Stop.
3. **Is it an error or system-state message?** → modal dialog, banner, or inline message by severity, not a popover/tooltip. Stop.
4. **Does the content fit on one line with no associated action, and may it auto-dismiss?** → **tooltip**. Stop.
5. **Must the layer host interactive elements (links, buttons, quick edit, filters)?**
   - Anchored, lightweight, dismiss-on-outside-click → **toggletip** (reference system B) — or, where the system forbids interactive tooltips, a **popover** (reference system A folds the toggletip role into a prompted tooltip with a tertiary button, or a popover).
   - Richer content, possible images, multi-step sequence → **popover**.
6. **Is the content long, or a self-contained branch off the main flow (registration, forms, legal text, media)?** → **full-screen modal** (mobile) or a **dialog/sheet** (more content than a popover allows).
7. **Do two related surfaces need to be explored at once (e.g., a list/detail beside a map)?** → **sheet** (mobile / narrow) or **drawer** (web / tablet side panel).

### When to use each component

- **tooltip** — name an icon-only button that lacks a visible label (web); supply supplementary, useful, non-essential information on hover or focus; define an inline term (dotted-underline definition variant — the only standalone form in reference system B); deliver subtle nudges (feature education, upsell, disclosure) sparingly; reveal truncated or secondary text on demand when space is tight (web). *(icon-button labeling and "non-essential only" are convergent A+B — strong rules.)*
- **toggletip** — place an interactive element inside an anchored tip; quick in-context edit without leaving the page; lightweight filter panel that overlays the content. *(reference system B; in reference system A this role is covered by a prompted tooltip with a tertiary button or by a popover.)*
- **popover** — chain several steps in a guided experience (tour, onboarding) anchored to UI; present contextual content modally over its target (spotlight); include a simple supporting image; host interactive elements accessibly; reveal extra detail about a specific element on demand. *(reference system A + B.)*
- **modal** — the system needs an immediate response before continuing; notify urgent information (system errors, consequences of an action); confirm a decision, describing the action and its consequences (danger variant for destructive ones). *(reference system B.)*
- **full-screen modal** — a self-contained task or message that returns the user to the prior context on completion; typical cases: registration/onboarding, forms, terms and conditions, messages, contact pickers, settings. *(reference system A.)*
- **drawer** — web/tablet reliable space for contextual actions and information: filters affecting the main content, detail beside a list, location detail over a map, settings. *(reference system A.)*
- **sheet** — two related surfaces explored simultaneously (results over a map); high-volume scrollable content, multi-step navigation from the sheet header, or robust content likely to launch further dialogs. *(reference system A; overlaps with drawer on wide viewports and with toggletip on the filters use case.)*

### When not to use (highest-value rules)

- Do not use a **popover** for one-line hints with no action — use a **tooltip** instead.
- Do not use a **popover** or **tooltip** for action feedback — use a **toast/snackbar** instead.
- Do not use a **popover** for error messages — use a **modal dialog, banner, or inline message** by severity.
- Do not use a **popover** for very long content — use a **dialog or sheet** instead.
- Do not use a **tooltip** for first-time onboarding — use a **popover** with an opt-in multi-step tour.
- Do not put critical information, essential task instructions, or required input in a **tooltip/toggletip** — use **always-visible helper text, a dialog, a banner, or a modal** by severity. *(convergent A+B — strong rule.)*
- Do not nest a **popover** inside another popover — use a **modal** or redesign the experience.

### X vs Y comparison tables

| | tooltip | popover |
|---|---|---|
| **Modality** | Always non-modal | Can be modal (instructional) or non-modal (informational) |
| **Multi-step** | None | Supports paginated multi-step tours |
| **Content length** | ≤ 2 lines, no chrome | Heading + body + optional artwork/custom content |
| **Images** | No | Yes (complementary only) |
| **Auto-dismiss** | Supported (timeout) | No — stays until explicit dismissal |
| **Internal navigation** | None | Pagination between steps |

| | tooltip | toggletip |
|---|---|---|
| **Trigger** | Hover or focus | Click / Enter-Space |
| **Content** | Brief, non-interactive | May hold interactive elements |
| **Dismiss** | Mouse-leave or Esc | Re-click trigger, outside click, or Esc |

| | toggletip / popover | modal |
|---|---|---|
| **Criticality** | Supplementary, optional | Critical or required |
| **Input** | Optional | Mandatory to proceed |
| **Flow** | Anchored, non-blocking | Traps focus, blocks the page |

| | tooltip | helper text (always visible) |
|---|---|---|
| **Criticality** | Useful but dispensable | Critical to complete the task |
| **Discoverability** | Hidden behind hover | Permanently visible |

| | drawer | sheet |
|---|---|---|
| **Platform lean** | Web / tablet | Mobile (bottom) / wide (side) |
| **Background** | Modal or non-modal | Modal or non-modal; push or overlap on wide |
| **Expandability** | Persistent fixed panel | Optional snap points + grabber |

| | modal (centered) | full-screen modal |
|---|---|---|
| **Task size** | Brief: confirmations, urgent notices, single input | Self-contained branch: registration, forms, legal, pickers |
| **Interruption** | Short | Longer, off the main flow |

| | full-screen modal (stacked sheet) | full-screen modal (immersive) |
|---|---|---|
| **Prior context** | Top edge visible — aids recall of the interrupted flow | Hidden |
| **Content** | General tasks/messages | Media (video, photo, scanning) or complex tasks |
| **Platform** | Where the platform supports it | Both mobile platforms (cross-platform default) |

---

## Variant and size selection

Map each dimension below to the real variant axis of the target component (prop names will differ). State the criterion against the concept, not the prop.

### popover — tip style (relationship affordance)

| Concept | Use when |
|---|---|
| no tip | The trigger already shows a pressed/active state that communicates the connection; sit the container flush to the trigger's edge with a small (≈4px) gap. |
| caret tip | The trigger has no visible pressed state (typical of icon buttons); the caret signals the relationship and stays centered on the trigger. |
| tab tip | The popover connects to a toolbar or header area; edges sit flush (0px gap) with square corners. |

### popover — shape, layer, pointer origin, presentation, emphasis

- **Shape:** rounded corners by default; square corners only for tab-tip popovers connected to toolbars/headers.
- **Color layer:** choose the surface layer by the background it floats over and the contrast wanted (map to the system's layering tokens / inverse surface).
- **Pointer origin:** horizontal origin (leading/trailing) only on wide viewports; vertical origin (above/below) works on narrow and wide. *(reference system A.)*
- **Presentation by intent:** instructional (action-oriented, teaches *how* to use a feature) → **modal**, may auto-trigger after events; informational (teaches *what* a feature is) → **non-modal**, opens on demand only. Modality is decided by content intent, not visual preference.
- **Emphasis modifier — spotlight:** onboarding tours / feature reveals dim the rest of the screen to highlight the anchored element.

### modal — size and variant

| Concept | Use when |
|---|---|
| extra-small / small size | Brief messages, confirmations, simple notices |
| medium / large size | Complex content: data tables, long forms |
| passive variant | Information-only; no actions, just a close (X) control |
| transactional variant | An action is required to complete and close; Cancel + primary |
| danger variant | Destructive/irreversible, high-impact; the primary slot becomes a danger button with a destructive verb |
| acknowledgment variant | The user only needs to acknowledge; a single button (OK-type) |
| progress variant | Long multi-step task inside the modal; Cancel + Previous + Next/finish |

### full-screen modal — presentation

| Concept | Use when |
|---|---|
| stacked sheet | Default where the platform supports it: the prior context's top edge stays visible and aids recall of the interrupted flow |
| immersive | Immersive content (video, photo, code scanning) or complex full-screen tasks; available on both mobile platforms |

### sheet — expandability, progress, wide behavior, presentation, alignment

| Dimension | Option | Use when |
|---|---|---|
| Expandability | expandable | Content benefits from snap points (collapsed/half/expanded); must show the grabber affordance |
| Expandability | fixed | Static height; no grabber; hugs content height on narrow viewports |
| Progress indicator | determinate | Process duration is known |
| Progress indicator | indeterminate | Process duration is unknown |
| Progress indicator | none (border) | No progress to communicate; the header shows a border instead |
| Wide-viewport behavior | push | The main content must stay fully visible; the sheet pushes it aside |
| Wide-viewport behavior | overlap | Partial background context is enough; the sheet overlaps |
| Presentation | modal | Interaction must be confined to the sheet (scrim blocks the background) |
| Presentation | non-modal | The background must stay operable |
| Text alignment | center (default) / left | Centered by default; left as a customization, kept consistent app-wide |

### drawer — presentation

- **non-modal** to keep the background accessible; **modal** (with scrim) to confine interaction to the panel.

### tooltip — display mode and subtype

| Dimension | Option | Use when |
|---|---|---|
| Display mode | unprompted (auto) | Proactive nudges (upsell, education); more disruptive — ration frequency, minimal text, 5–7s timeout |
| Display mode | prompted (user-triggered) | Secondary information under user control (hover/focus/tap); more relevant on web |
| Subtype | definition tooltip | The only standalone use: define an inline term marked with a dotted underline |
| Internal button hierarchy | tertiary | If the system permits a button inside the tooltip (reference system A), it must be a tertiary icon button — the right emphasis on so small a surface |

---

## Placement and layout

- **Anchor every tooltip/toggletip/popover to the element it describes; the pointer (caret) always points at the trigger.** *(convergent A+B — strong rule.)*
- **Popover, no tip:** trigger sits flush to the container edge with a ≈4px gap.
- **Popover, caret tip:** caret and trigger stay vertically centered on each other; the container may align to the trigger's start, center, or end.
- **Popover, tab tip:** edges flush with the panel/toolbar edges, 0px gap.
- **Tooltips/toggletips** position above, below, left, or right of the trigger; tooltips auto-place by default; the container may align start/center/end to avoid running off-page.
- **Popover pointer origin:** horizontal origin (leading/trailing) is supported on wide viewports only; vertical origin (above/below) works on both narrow and wide.
- **Popover max width:** ≈4 grid columns. **Toggletip:** hard cap ≈288px wide, height variable by content.
- **Popover on narrow viewport (<600px):** maxWidth = viewport width − 32; minWidth ≈ 320 − 48; maxHeight = (viewport height / 2) − safe area. *(formulas expressed relative to the viewport, not fixed pixels.)*
- **Sheet, narrow (<600px):** anchored to the bottom edge, full width, overlapping the content.
- **Sheet, wide (>600px):** anchored to a side (left or right), full height; push or overlap.
- **Sheet snap points (expandable, narrow):** collapsed 10–30% of screen height; half 40–80%; expanded near the top (~60px below the status bar), nearly full, or full.
- **Sheet dismiss (X)** sits as the trailing (right) header action.
- **Full-screen modal final action** goes in a fixed docked button anchored at the bottom, or inline at the end of the content — never in the navigation header (easy to miss and out of thumb reach on large devices).
- **Modal transactional footer:** two buttons flush to the bottom edge, each 50% width; secondary (Cancel) left, primary right. **Progress modal:** Cancel (ghost) left, Previous + Next grouped right.
- **Drawer** slides in from a side edge of the screen.
- **Modal** shows a semi-transparent dark scrim covering the page and blocking background interaction.

---

## Content rules

- **Popover** contains at minimum a heading and an explicit dismiss control; optionally artwork (icon/badge), a custom content container, and pagination.
- **Modal, full-screen modal, and sheet always carry a title** — it orients the user to the new context, especially for assistive-technology users. *(convergent A+B — strong rule.)*
- **Modal title:** a short verb phrase naming the task; if opened from a button, reuse that button's label as the title.
- **Modal description:** optional — omit it if the title already makes the purpose clear.
- **Action labels:** active verbs (Add, Delete, Save); avoid passive words (Done, OK). *Exception:* the acknowledgment variant uses a single OK-type button.
- **Danger modal primary:** label with the concrete destructive verb (Delete, Remove, Stop).
- **Progress modal last step:** re-label Next with the finishing action (Complete, Done).
- **Tooltip content:** relevant, specific, and brief; never essential task instructions; sentence case, complete sentences with end punctuation; ≤ 2 lines (3 in more verbose locales); may carry rich text, underline, links, and color.
- **Icon-button tooltip:** a concise one-to-two-word description.
- **Popover heading:** ≤ 2 lines; **body:** 2 lines default, 3 max.
- **Sheet title and paragraph** truncate after 2 lines on narrow viewports (configurable to 3).
- **Images inside a popover** must be complementary — never duplicate the UI element the popover points at.
- **Tooltips never state the obvious** — they add value only by adding new information.
- **Dismiss always uses the X icon** — universally understood; never substitute another icon (e.g., a check).

---

## Behavior and interaction conventions

- **One popover open at a time** *(convergent A+B — strong rule; prevents cognitive overload and layer conflicts).*
- **One unprompted tooltip at a time;** never multiple simultaneous auto-tooltips.
- **Esc closes any open overlay** (tooltip, toggletip, popover, sheet, modal). *(convergent keyboard convention.)*
- **Tooltip trigger:** hover or focus reveals it (tabbing to the trigger shows it); it dismisses on mouse-leave or Esc. A click-activated tip holding interactive content is a toggletip/popover, not a tooltip.
- **Unprompted tooltip dismissal:** 5–7s timeout, plus close-button or whole-tooltip interaction, plus Esc. **Prompted tooltip dismissal:** mouse-leave, or click/tap on the close or the trigger itself.
- **Auto-close is a time limit.** A tooltip that closes on a timer is a time limit set by the content (WCAG 2.2.1 Timing Adjustable). It requires that the person can pause, extend, or recover the content (hover or focus on the tooltip pauses the timer; the content stays reachable from its trigger), or that the content is not essential.
- **Hover and focus content (WCAG 1.4.13).** A tooltip shown on hover or focus must stay visible while the pointer is over the trigger or the tooltip, or focus is on the trigger, until the person dismisses it (Esc) or its information is no longer valid. Mouse-leave means leaving both the trigger and the tooltip.
- **Toggletip:** opens on click or Enter/Space with the trigger focused; closes on re-click, outside click, or Esc.
- **Popover (reference system B):** click toggles; click on trigger or outside closes; a hover variant opens on hover and closes on leave; Enter/Space toggles with the trigger focused.
- **Popover (reference system A):** stays open until explicit dismissal; a visible close control is required (X icon or a "Got it"-type button); Esc and scrim-click are complementary only, never sufficient alone.
- **Instructional (modal) popovers** may auto-trigger after system events; **informational (non-modal) popovers** open on user demand only.
- **Spotlight:** the modal popover may dim the page to highlight its anchored element in onboarding tours.
- **Multi-step popovers must not jump between different pages of the flow** — critical for assistive-technology users.
- **Guided tours are opt-in** — the user decides to participate.
- **Stacked-sheet presentation** snapshots the prior context and stacks the new modal on top, leaving its top edge visible.
- **Immersive full-screen modal** dismisses via the final action or a cancel (X) button; an explicit dismiss control must always exist.
- **Unsaved-work guard:** if closing a modal, full-screen modal, or sheet could lose work, intercept the close with a confirmation dialog that explains the situation and offers options.
- **Expandable sheet:** tapping the grabber cycles snap points; swiping up expands, down collapses. **Motion:** 400ms; entry `cubic-bezier(0.23, 1, 0.32, 1)`; exit `cubic-bezier(0.86, 0, 0.07, 1)`.
- **Sheet valid dismissals:** trailing X, primary button (Save/Done) in the dock, Cancel in the dock; Esc and scrim-click are complements only.
- **Drawers and sheets stay open until dismissed;** non-modal keeps the background interactive, modal blocks it with the scrim.
- **Modal focus:** traps focus until close; on open, focus moves to the first input-accepting element (with no input, see `BEH-DLG-001` in the actions-menus playbook).
- **Modal validation:** invalid input keeps a transactional modal open, showing inline error states and messages.
- **Modal loading:** spinner with a body scrim and the primary button disabled.
- **Modal overflow** scrolls vertically only — header and footer fixed, a bottom gradient hinting more content; never horizontal scroll.
- **Tooltips never block the experience** — the user must be able to continue the task with minimal interruption; in active-safety contexts (e.g., driving) automatic tooltips are prohibited.

---

## Anti-patterns

| Don't | Instead | Why (user outcome) |
|---|---|---|
| Publish a popover with no dismiss button | Always include a close (X) or a primary/secondary button that dismisses; Esc and scrim are complements only | Touch and AT users may have no way to close it |
| Nest a popover inside another popover | Use a modal or redesign the experience | Stacked floating layers break focus and the mental model |
| Put an image in a popover that duplicates the element it points at | Use complementary images only, or none | Redundant artwork adds noise without adding meaning |
| Show several popovers at once | One at a time | Multiple layers overload attention |
| Make a multi-step tour jump between different pages | Keep all steps on the same page | Page jumps disorient assistive-technology users |
| Launch guided tours automatically without consent | Offer participation as opt-in | Unrequested takeovers disrespect user attention |
| Use a tooltip to state the obvious | Remove it, or limit it to genuinely new information | Empty tooltips waste attention and erode trust in tips |
| Use a tooltip for first-time onboarding | Use a popover with a multi-step sequence | Onboarding needs sequence, modality, and explicit dismissal |
| Convey critical information or complex states in a tooltip | Always-visible helper text, a dialog, or a banner by severity | Hover-hidden content may never be discovered |
| Use a tooltip for action feedback | Toast/snackbar | Feedback needs state semantics and its own dismissal behavior |
| Show several unprompted tooltips at once | One at a time, sparingly | Competing auto-tips overwhelm the user |
| Use a non-X icon (e.g., a check) for dismissal | The X icon, universally understood | An unfamiliar dismiss affordance leaves users stuck |
| Put a text button inside a tooltip | A compact tertiary icon button | A text button overflows so small a surface |
| Show a wall of text in an unprompted tooltip | ≤ ~2 lines; move long content to a sheet or dialog | Long auto-tips block the task and get ignored |
| Hide always-needed information behind hover | Persistent text in the interface itself | Hover-dependent info disappears for touch and keyboard users |
| Auto-show tooltips while the user is driving / in active-safety contexts | Suppress them | They can obscure critical information and create physical risk |
| Educate on already-universal interactions (e.g., scrolling) | Reserve education for genuinely new patterns | Teaching the obvious is noise users learn to dismiss reflexively |
| Place the full-screen modal's final action in the navigation header | Bottom-docked button or inline at the end of the content | Header actions are missed and out of thumb reach |
| Omit the title on a modal, sheet, or full-screen modal | Always present a title that sets the context | Untitled surfaces disorient AT users especially |
| Allow horizontal scroll in overflowing modal content | Vertical body scroll only, with fixed header and footer | Horizontal scroll hides content and breaks scanning |
| Label transactional actions with passive words (OK, Done) | Active verbs that name the action (Add, Delete, Save) | Vague labels hide what pressing will do |

---

## Machine rules

Canonical YAML per `usage-layer-patterns.md` §6. Selectors target generic roles; map `component` to the target DS component and `props`/`slot` to its real prop names. All rules are pattern-derived: where a rule converges in both reference systems it may ship at its stated severity; single-system `error` rules should be downgraded to `warning` until the target DS confirms them (`observed` or owner sign-off).

```yaml
- id: CARD-POPOVER-001
  type: cardinality
  title: "One popover open at a time"
  selector: { component: popover, context: { scope: screen } }
  constraint: { op: max_count, value: 1 }
  rationale: "Multiple floating layers overload attention and conflict."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [overlay, cardinality]

- id: CARD-TOOLTIP-001
  type: cardinality
  title: "One unprompted tooltip at a time"
  selector: { component: tooltip, props: { display_mode: unprompted }, context: { scope: screen } }
  constraint: { op: max_count, value: 1 }
  rationale: "Competing automatic tips overwhelm and split attention."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, cardinality]

- id: COMP-POPOVER-001
  type: composition
  title: "Popover requires an explicit dismiss control"
  selector: { component: popover, props: { presentation: persistent } }
  constraint: { op: requires, element: [dismiss-button] }
  rationale: "Without a visible control, touch and AT users cannot close it; Esc/scrim do not count alone."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, accessibility, dismissal]

- id: COMP-POPOVER-002
  type: composition
  title: "Popover requires a heading"
  selector: { component: popover }
  constraint: { op: requires, element: [heading] }
  rationale: "Minimum anatomy is heading plus dismiss control."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, content]

- id: COMP-POPOVER-003
  type: composition
  title: "No nested popovers"
  selector: { component: popover, context: { parent: popover } }
  constraint: { op: forbids, companion: popover }
  alternatives: [modal]
  rationale: "Nested floating layers break focus and the mental model."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, composition]

- id: THR-POPOVER-001
  type: threshold
  title: "Popover max width 4 columns"
  selector: { component: popover }
  constraint: { op: max_length, value: 4, unit: grid-columns }
  rationale: "Bounded width preserves legibility and anchoring."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, layout]

- id: THR-TOGGLETIP-001
  type: threshold
  title: "Toggletip max width 288px"
  selector: { component: toggletip }
  constraint: { op: max_length, value: 288, unit: px }
  rationale: "Explicit width cap; height varies by content."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, layout]

- id: CONT-POPOVER-001
  type: content
  title: "Popover heading max 2 lines"
  selector: { component: popover, props: { slot: heading } }
  constraint: { op: max_lines, value: 2 }
  rationale: "Truncation table keeps the surface scannable."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, content]

- id: CONT-POPOVER-002
  type: content
  title: "Popover body max 3 lines"
  selector: { component: popover, props: { slot: body } }
  constraint: { op: max_lines, value: 3 }
  rationale: "Two lines default, three maximum; longer content moves to a dialog/sheet."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, content]

- id: CONT-TOOLTIP-001
  type: content
  title: "Tooltip message max lines"
  selector: { component: tooltip, props: { slot: message } }
  constraint: { op: max_lines, value: 2 }
  exceptions: ["verbose locales: up to 3 lines"]
  rationale: "Tooltips stay brief; long content belongs in a sheet or dialog."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, content]

- id: COMP-TOOLTIP-001
  type: composition
  title: "Tooltip interactive-content policy"
  selector: { component: tooltip }
  constraint: { op: expr, value: "strict: forbids interactive children (derive to toggletip); permissive: at most 1 tertiary icon button, never a text button" }
  alternatives: [toggletip, popover]
  rationale: "Systems diverge (B strict, A permissive); pick one policy and apply it consistently."
  severity: warning
  evidence: needs_validation
  source_label: "design owner decision (A/B divergence)"
  tags: [overlay, composition]

- id: CONT-TOOLTIP-002
  type: content
  title: "Tooltip content must be non-essential"
  selector: { component: tooltip }
  constraint: { op: forbids, usage: "critical info, essential task instructions, or required input" }
  alternatives: [helper-text, modal, banner]
  rationale: "Hover-hidden content may never be discovered; critical content needs a visible surface."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, accessibility, content]

- id: CONT-TOOLTIP-003
  type: content
  title: "Icon-button tooltip label length"
  selector: { component: tooltip, context: { trigger: icon-button } }
  constraint: { op: max_words, value: 2 }
  rationale: "Concise label names the action without overflow."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, content, microcopy]

- id: PAIR-BUTTON-001
  type: pairing
  title: "Icon-only button needs an accessible label"
  selector: { component: button, props: { content: icon-only }, context: { platform: web } }
  constraint: { op: requires, companion: tooltip }
  exceptions: ["mobile: use a button with a visible label instead of a tooltip"]
  rationale: "An icon-only button of non-obvious purpose must be named for all users."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B; mobile variant A)"
  tags: [overlay, accessibility, pairing]

- id: CONT-TOOLTIP-004
  type: content
  title: "Dismiss icon must be X"
  selector: { component: tooltip, props: { slot: dismiss-button } }
  constraint: { op: equals, value: "icon:close-x" }
  rationale: "The X is universally understood as close; other icons confuse."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, content, dismissal]

- id: PAIR-TOOLTIP-001
  type: pairing
  title: "Tooltip button must be tertiary"
  selector: { component: tooltip, props: { slot: button } }
  constraint: { op: equals, prop: hierarchy, value: tertiary }
  rationale: "Tertiary emphasis fits a small surface."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, hierarchy]

- id: BEH-TOOLTIP-001
  type: state-behavior
  title: "Unprompted tooltip timeout"
  selector: { component: tooltip, props: { display_mode: unprompted } }
  constraint: { op: within, min: 5, max: 7, unit: s }
  rationale: "Auto-dismiss after 5-7s plus proactive close and Esc."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, dismissal, timing]

- id: ACC-TOOLTIP-001
  type: accessibility
  title: "Timed tooltip can be paused, extended, or recovered"
  selector: { component: tooltip, props: { display_mode: unprompted } }
  constraint: { op: requires, behavior: "the person can pause, extend, or recover the content (hover or focus pauses the timer; content stays reachable from the trigger); skipped only when the content is not essential" }
  rationale: "A timed close is a time limit set by the content; people who read or act slowly need a way to keep it."
  severity: warning
  evidence: needs_validation
  source_label: "WCAG 2.2 SC 2.2.1 Timing Adjustable (A); requires runtime/accessibility validation"
  tags: [overlay, accessibility, timing]

- id: ACC-TOOLTIP-002
  type: accessibility
  title: "Hover and focus tooltip stays visible while hovered or focused"
  selector: { component: tooltip, props: { display_mode: prompted } }
  constraint: { op: requires, behavior: "stays visible while the pointer is over the trigger or the tooltip, or focus is on the trigger, until dismissed with Esc or no longer valid" }
  rationale: "People who magnify the screen or move the pointer slowly must be able to read the content without it vanishing."
  severity: error
  evidence: needs_validation
  source_label: "WCAG 2.2 SC 1.4.13 Content on Hover or Focus (AA); requires runtime/accessibility validation"
  tags: [overlay, accessibility, hover]

- id: ACC-OVERLAY-001
  type: accessibility
  title: "Esc dismisses any open overlay"
  selector: { component: [tooltip, toggletip, popover, sheet, modal] }
  constraint: { op: requires, behavior: "esc-dismiss" }
  rationale: "Common keyboard convention across both systems."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, accessibility, keyboard]

- id: BEH-TOOLTIP-002
  type: state-behavior
  title: "Suppress automatic tooltips while driving"
  selector: { component: tooltip, context: { environment: active-driving } }
  constraint: { op: forbids, usage: "automatic display" }
  rationale: "Auto-tips can obscure critical info and create physical risk."
  severity: error
  evidence: needs_validation
  source_label: "pattern-derived (single reference system A); requires owner confirmation of context"
  tags: [overlay, safety, platform-context]

- id: ACC-MODAL-001
  type: accessibility
  title: "Modal traps focus until close"
  selector: { component: modal }
  constraint: { op: focus, trap: true, until: close }
  rationale: "Keyboard users must not tab out of an open modal."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, accessibility, focus]

- id: ACC-MODAL-002
  type: accessibility
  title: "Modal initial focus on first input"
  selector: { component: modal, context: { event: open } }
  constraint: { op: focus, target: first-input-accepting-element }
  exceptions:
    - "no input-accepting element: focus follows BEH-DLG-001 in the actions-menus playbook (primary button, or the least destructive control when the primary action is destructive)"
  rationale: "Predictable entry point for keyboard and AT users."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, accessibility, focus]

- id: CONT-MODAL-001
  type: content
  title: "Modal title required"
  selector: { component: [modal, full-screen-modal] }
  constraint: { op: requires, element: [title] }
  rationale: "Orients the user to the new context; mirrors the trigger label when applicable."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, content]

- id: CONT-SHEET-001
  type: content
  title: "Sheet title recommended"
  selector: { component: sheet }
  constraint: { op: requires, element: [title] }
  rationale: "Its absence disorients users, especially with disabilities."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, content]

- id: BEH-MODAL-001
  type: state-behavior
  title: "Modal body scrolls vertically only"
  selector: { component: modal, props: { slot: body } }
  constraint: { op: forbids, behavior: "horizontal-scroll" }
  rationale: "Horizontal scroll hides content and breaks scanning."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, interaction]

- id: COMP-MODAL-001
  type: composition
  title: "Modal header and footer stay fixed on scroll"
  selector: { component: modal }
  constraint: { op: requires, behavior: "fixed-header-footer-on-scroll" }
  rationale: "Keeps title and actions visible while the body scrolls."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, composition]

- id: BEH-MODAL-002
  type: state-behavior
  title: "Validate before closing a transactional modal"
  selector: { component: modal, props: { variant: transactional } }
  constraint: { op: forbids, behavior: "close-via-primary-with-invalid-input" }
  rationale: "Invalid input keeps it open, showing inline errors."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, validation, state]

- id: BEH-MODAL-003
  type: state-behavior
  title: "Loading disables the primary action"
  selector: { component: modal, context: { state: loading } }
  constraint: { op: requires, behavior: "spinner-scrim-and-disabled-primary" }
  rationale: "Prevents double submits and communicates the state."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, state]

- id: COMP-MODAL-002
  type: composition
  title: "Passive modal has no footer actions"
  selector: { component: modal, props: { variant: passive } }
  constraint: { op: forbids, element: [footer-action-button] }
  rationale: "Information-only; only a close (X) control."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, composition, variant]

- id: COMP-MODAL-003
  type: composition
  title: "Transactional modal has exactly two buttons"
  selector: { component: modal, props: { variant: transactional } }
  constraint: { op: exact_count, element: footer-button, value: 2 }
  rationale: "Cancel (secondary) plus primary action."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, composition, variant]

- id: CARD-MODAL-001
  type: cardinality
  title: "Acknowledgment modal has one button"
  selector: { component: modal, props: { variant: acknowledgment } }
  constraint: { op: exact_count, element: footer-button, value: 1 }
  rationale: "The user only needs to acknowledge the message."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, cardinality, variant]

- id: PAIR-MODAL-001
  type: pairing
  title: "Danger modal uses a danger button"
  selector: { component: modal, props: { variant: danger } }
  constraint: { op: requires, prop: { primary_button_style: danger } }
  rationale: "High-impact visual signal; reserved for destructive/irreversible actions."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, variant, hierarchy]

- id: COMP-MODAL-004
  type: composition
  title: "Progress modal button set"
  selector: { component: modal, props: { variant: progress } }
  constraint: { op: requires, element: [cancel-ghost-left, previous-secondary-right, next-primary-right] }
  rationale: "Cancel + Previous + Next; the last step re-labels Next with the finishing action."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, composition, variant]

- id: PLACE-MODAL-001
  type: placement
  title: "Two-button modal footer 50/50"
  selector: { component: modal, props: { slot: footer, button_count: 2 } }
  constraint: { op: position, value: "each 50% width, flush to bottom edge; secondary left, primary right" }
  rationale: "Prescribed footer layout."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, placement]

- id: CONT-MODAL-002
  type: content
  title: "Modal buttons use active verbs"
  selector: { component: modal, props: { slot: button } }
  constraint: { op: matches, formula: "{verb} {noun}", case: sentence }
  exceptions: ["acknowledgment variant: a single OK-type button is allowed"]
  rationale: "Active verbs announce exactly what will happen."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, content, microcopy]

- id: COMP-FSMODAL-001
  type: composition
  title: "Full-screen modal requires an explicit dismiss control"
  selector: { component: full-screen-modal }
  constraint: { op: requires, element: [dismiss-control] }
  rationale: "There must be a cancel (X) or final action to exit."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, dismissal]

- id: PLACE-FSMODAL-001
  type: placement
  title: "Full-screen modal final action not in the header"
  selector: { component: full-screen-modal, props: { slot: final-action } }
  constraint: { op: position, value: "bottom-docked or inline at content end", forbid: "navigation-header" }
  rationale: "Header actions are missed and out of thumb reach."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, placement]

- id: BEH-OVERLAY-001
  type: state-behavior
  title: "Confirm before closing with unsaved work"
  selector: { component: [modal, full-screen-modal, sheet], context: { state: unsaved-changes } }
  constraint: { op: requires, behavior: "intercept-close-with-confirmation-dialog" }
  rationale: "Prevents loss of work."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, state, loss-prevention]

- id: PLACE-SHEET-001
  type: placement
  title: "Sheet dismiss (X) is the trailing header action"
  selector: { component: sheet, props: { slot: header } }
  constraint: { op: align, value: trailing, element: dismiss-button }
  rationale: "Placement convention."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, placement]

- id: PAIR-SHEET-001
  type: pairing
  title: "Expandable sheet shows a grabber; fixed sheet hides it"
  selector: { component: sheet }
  constraint: { op: pairs, map: { expandable: show-grabber, fixed: no-grabber } }
  rationale: "The grabber is the affordance for expand/collapse."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, pairing, affordance]

- id: THR-SHEET-001
  type: threshold
  title: "Sheet snap-point ranges"
  selector: { component: sheet, props: { expandable: true }, context: { breakpoint: { max: 599 } } }
  constraint: { op: expr, value: "collapsed 10-30% screen height; half 40-80%; expanded near top (~60px below status bar) / nearly full / full" }
  rationale: "Snap-point specification."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, layout, dimension]

- id: BEH-SHEET-001
  type: state-behavior
  title: "Sheet motion spec"
  selector: { component: sheet }
  constraint: { op: expr, value: "duration 400ms; entry cubic-bezier(0.23,1,0.32,1); exit cubic-bezier(0.86,0,0.07,1)" }
  rationale: "Motion specification."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, motion]

- id: PLACE-SHEET-002
  type: placement
  title: "Sheet narrow: bottom-anchored, full width"
  selector: { component: sheet, context: { breakpoint: { max: 599 } } }
  constraint: { op: position, value: "bottom edge, full width, overlapping content" }
  rationale: "Responsive behavior on narrow viewports."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, placement, responsive]

- id: PLACE-SHEET-003
  type: placement
  title: "Sheet wide: side-anchored, full height"
  selector: { component: sheet, context: { breakpoint: { min: 600 } } }
  constraint: { op: position, value: "side-anchored, full height; push or overlap" }
  rationale: "Responsive behavior on wide viewports."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, placement, responsive]

- id: PLACE-POPOVER-001
  type: placement
  title: "Popover horizontal pointer wide-only"
  selector: { component: popover, props: { slot: pointer } }
  constraint: { op: expr, value: "horizontal origin (leading/trailing) allowed only on wide viewports; narrow uses vertical origin (above/below)" }
  rationale: "Viewport support matrix."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, placement, responsive]

- id: THR-POPOVER-002
  type: threshold
  title: "Popover narrow-viewport size bounds"
  selector: { component: popover, context: { breakpoint: { max: 599 } } }
  constraint: { op: expr, value: "maxWidth = viewportWidth - 32; minWidth ~= 320 - 48; maxHeight = (viewportHeight / 2) - safeArea" }
  rationale: "Breakpoint table expressed relative to the viewport."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, layout, responsive]

- id: PLACE-POPOVER-002
  type: placement
  title: "No-tip popover 4px gap"
  selector: { component: popover, props: { tip: none } }
  constraint: { op: position, value: "trigger flush to container side with 4px gap" }
  rationale: "Placement spec."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, placement]

- id: PLACE-POPOVER-003
  type: placement
  title: "Tab-tip popover 0px gap, square corners"
  selector: { component: popover, props: { tip: tab } }
  constraint: { op: position, value: "0px gap; edges flush to panel; square corners" }
  rationale: "Placement spec."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system B)"
  tags: [overlay, placement, shape]

- id: PLACE-POPOVER-004
  type: placement
  title: "Caret aligned with trigger"
  selector: { component: [popover, tooltip, toggletip], props: { tip: caret } }
  constraint: { op: align, value: "caret points at and centers on the trigger" }
  rationale: "Communicates the layer-trigger relationship."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, placement]

- id: BEH-POPOVER-001
  type: state-behavior
  title: "Multi-step popover stays on one page"
  selector: { component: popover, props: { multi_step: true } }
  constraint: { op: forbids, behavior: "navigate-between-pages" }
  rationale: "Page jumps disorient assistive-technology users."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, accessibility, interaction]

- id: BEH-POPOVER-002
  type: state-behavior
  title: "Guided tours are opt-in"
  selector: { component: popover, props: { mode: tour } }
  constraint: { op: requires, behavior: "user-opt-in-before-start" }
  rationale: "Respects user attention."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system A)"
  tags: [overlay, interaction]

- id: COMP-OVERLAY-001
  type: composition
  title: "Modal presentation requires a scrim"
  selector: { component: [modal, popover, sheet, drawer], props: { presentation: modal } }
  constraint: { op: requires, element: [scrim] }
  rationale: "A semi-transparent scrim defines modality and blocks background interaction."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [overlay, composition, modality]

- id: BEH-TOOLTIP-003
  type: state-behavior
  title: "Tooltip triggers on hover or focus only"
  selector: { component: tooltip }
  constraint: { op: forbids, behavior: "click-persistent-trigger-with-interactive-content" }
  alternatives: [toggletip, popover]
  rationale: "Click-activated interactive tips are toggletips/popovers; tooltips reveal on hover/focus (A also allows unprompted auto-display)."
  severity: info
  evidence: needs_validation
  source_label: "design owner decision (A/B boundary)"
  tags: [overlay, interaction, boundary]
```

---

## Designer validation points

The following are **product-intent** decisions or unverifiable-at-build behaviors. They publish only with a `needs_validation` note and must be confirmed by the design owner or a runtime/accessibility check (see `usage-layer-patterns.md` §7).

- **Which overlay tier the content deserves.** Whether content is "critical" (forces a modal), "supplementary" (allows a popover/tooltip), or "feedback" (routes to toast) is an intent call, not a structural one. The whole decision tree hinges on this classification.
- **Instructional vs informational popover intent.** This judgment mechanically determines modality (modal vs non-modal) and whether the popover may auto-trigger. The writer cannot infer intent from structure alone.
- **Interactive-tooltip policy (A/B divergence).** Reference system B forbids any interactive element in a tooltip and routes to a toggletip; reference system A permits a single tertiary icon button. Record both as a project decision and apply one consistently; do not resolve silently.
- **Toggletip-role coverage.** Whether the system even ships a toggletip, or folds its role into a prompted tooltip / popover, is a system-architecture decision the owner must confirm.
- **Destructive semantics.** What counts as destructive or irreversible (triggering the danger modal variant and its red primary) is product judgment; never apply danger styling to reversible actions.
- **Which action is primary.** The primary/secondary/tertiary mapping inside any overlay footer follows the system's emphasis scale and the most-likely user action — an intent decision, not a default.
- **Platform and safety scope.** Whether the product runs on web, mobile, or an active-safety context (e.g., driving, where auto-tooltips are prohibited) determines several rules (icon-button labeling, stacked-sheet availability, tooltip suppression). Confirm the target platforms.
- **Runtime behaviors.** Focus trap, initial-focus target, timed auto-dismiss (5–7s), motion curves, scroll/validation behavior, and Esc handling cannot be verified at build time — flag for runtime/accessibility validation.
- **Stacked-sheet vs immersive default.** The stacked-sheet presentation exists on only one mobile platform; the immersive default for cross-platform parity is a product/platform-support decision.
- **Wide-viewport sheet behavior (push vs overlap) and drawer modality.** Whether the background must stay fully visible/operable is a product trade-off between context and focus.
