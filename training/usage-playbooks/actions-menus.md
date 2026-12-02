# Usage playbook: actions-menus

Archetype playbook for the family of action-triggering components and the menus that group them. Derived from the convergent usage guidance of two public design systems, anonymized as **reference system A** and **reference system B**, per `training/usage-layer-patterns.md`. All rules are written against generic concepts (hierarchy, emphasis, leading icon, trigger) — map them to the real prop names of the target design system before applying.

---

## Scope

### Generic components covered

| Generic component | Role | Common aliases in arbitrary design systems |
|---|---|---|
| Button | Executes an action or system response on press | action button, CTA, push button |
| Icon button | Button whose only content is an icon | icon-only button, action icon, ghost icon |
| Link | Navigates to a destination | hyperlink, anchor, text link, inline link |
| Timed button | Button that auto-executes when a countdown expires | countdown button, auto-advance button |
| Button group | Horizontal/vertical set of 2–3 related buttons | action bar, button bar, button set |
| Menu | Temporary surface listing interactive options | dropdown menu, context menu, action list, popup menu |
| Menu item / divider / submenu | Parts of a menu | option, list item, separator, nested menu |
| Menu button | Labeled button + caret that opens a menu of equal-weight actions | dropdown button, actions button |
| Combo button | Default action button + chevron icon button opening alternatives | split button, dropdown split |
| Overflow menu | Icon-only "more" trigger opening per-item actions | kebab menu, more-actions menu, meatball menu, ellipsis menu |

### How to recognize membership in this family

A component of an arbitrary design system belongs to **actions-menus** when any of these signals match:

- **By role/semantics:** it renders (or behaves as) `button`, `a`/anchor, `menu`, `menuitem`, or a `menu`-owning trigger (`aria-haspopup`); it exists to *do something* or *go somewhere* on activation.
- **By name:** the name contains button, link, anchor, CTA, menu, dropdown (action-flavored), split/combo, overflow, kebab, "more actions", action list/bar/group.
- **By props:** it exposes an activation handler (`onClick`/`onPress`), a hierarchy/emphasis axis (`variant`, `kind`, `appearance`, `emphasis`: primary/secondary/tertiary/ghost), a destructive flag (`danger`, `destructive`), icon slots (`leadingIcon`/`trailingIcon`/`iconOnly`), a navigation target (`href`, `to`), or menu composition (`items`, `trigger`, `placement`, `open`).
- **Exclusions:** value-selecting dropdowns/selects (form inputs, not actions), toggle/switch controls, tabs and other navigation containers, and rich popovers belong to other archetypes — but they appear here as redirect targets.

---

## Decision model

### Core split: act vs navigate

The foundational rule of the family, convergent in both reference systems:

- **Use a button** to initiate or confirm an action: submit a form, save changes, confirm a choice, open a dialog, advance a flow, update current state.
- **Use a link** to navigate: another page of the app, an external site, an anchor on the same page, or an email/phone target (may launch another app).
- Do not use a button for navigation — use a link instead. Do not use a link for actions that change data or how it is displayed (save, edit, cancel, send) — use a button instead. Link styling promises navigation; breaking that promise breaks user expectation.

**Button vs link** (the canonical X-vs-Y table; both reference systems publish a near-identical one):

| Criterion | Button | Link |
|---|---|---|
| Purpose | Executes an action or system response | Navigates to a destination |
| Label | Concise action verb ("Save", "Continue") | Describes the destination, phrased as (part of) a sentence |
| Destination | Stays in context; may open a dialog | Page, site, anchor, email, phone |
| Platform | Common on web and mobile | Primarily a web pattern; mobile favors buttons |

> **Recorded divergence:** reference system A's comparison table files "opens a dialog/overlay" under link, while reference system B and the body of system A's own guidance treat it as button work. Adopt the majority position — opening overlays is a button action — and mark it `needs_validation` if the target DS states otherwise.

### Other confusable pairs

| Pair | Use the first when | Use the second when |
|---|---|---|
| Menu button vs combo button | All grouped actions share equal importance; none deserves direct exposure; trigger admits high/low emphasis types | One action is the dominant default and must run in one click; alternatives hide behind the chevron; high-emphasis trigger only |
| Menu button vs overflow menu | Page/view-level actions, typically in a page header, labeled trigger with caret | Per-item actions (table row, card) under space constraints; icon-only "more" trigger |
| Button group vs menu button | 2–3 related actions deserve direct visibility | More than 3 related actions — condense into a menu to avoid layout saturation |
| Menu vs dropdown (select) | Listing actions to execute, or navigation/quick-setting options | The user selects a value persisted as form data |
| Menu vs popover | Content is a flat list (max one submenu level) of simple interactive options | Complex inputs are needed: fields, composite controls, rich content |
| Timed button vs button | The screen demands immediate, time-boxed attention and the action is strictly optional — auto-advance on timeout must cause no harm | Anything else: mandatory flows, important or irreversible decisions, no time pressure (a standard button never executes itself) |
| Standalone link vs inline link | Link sits alone or immediately after content; no underline by default; may carry an icon (external-launch or internal-arrow) | Link lives inside a sentence; always underlined; never carries an icon; use sparingly |
| Secondary vs tertiary button | Substantive supporting actions, and most icon-only buttons (the background protects visibility) | Dismissive actions (cancel, dismiss, skip) — minimal prominence, never competing with the primary |

### Decision tree (textual)

```
Is the interaction's outcome navigation (page, site, anchor, email/phone)?
├─ YES → Link
│   ├─ Inside a sentence/paragraph? → Inline link (underlined, no icon, sparingly)
│   └─ Alone or after content?      → Standalone link (optional icon)
└─ NO → it executes an action
    ├─ Single action?
    │   ├─ Optional + needs time-boxed attention + harmless on timeout? → Timed button
    │   ├─ Icon enough to convey meaning AND space is scarce? → Icon button (with background protection)
    │   └─ Otherwise → Button (pick hierarchy: primary / secondary / tertiary-ghost; danger only if destructive)
    └─ Multiple related actions?
        ├─ 2–3 actions, all deserve visibility → Button group (one high-emphasis max)
        ├─ > 3 equal-importance actions, page level → Menu button
        ├─ One dominant default + alternatives, limited space → Combo button
        ├─ Per-row / per-card contextual actions → Overflow menu
        └─ Needs complex inputs inside the surface → Popover (leave this family)
            Needs a persisted form value → Dropdown/select (leave this family)
```

---

## Variant and size selection

Map each conceptual dimension below to whatever the target DS calls it (`variant`, `kind`, `appearance`, `size`, `density`…).

### Hierarchy / emphasis (buttons and triggers)

| Conceptual level | Use when | Constraints |
|---|---|---|
| Primary (highest emphasis) | The action the user will most likely take | Exactly one per screen (one per visible panel in multipanel tools) |
| Secondary | Supporting actions next to the primary or other content; default for most actions and most icon-only buttons (background = visual protection) | Pairs with primary; never two high-emphasis side by side |
| Tertiary / ghost (lowest emphasis) | Dismissive actions (cancel, dismiss, skip) and least-pronounced actions, often paired with a primary | No background; must not compete with the primary |
| Outline (if the DS has it) | Only inside button groups — never standalone (single reference system) | Placement-restricted |
| Brand/expressive (if the DS has it) | Branded experiences such as membership programs (single reference system) | Product-intent decision |

### Semantic emphasis

| Option | Use when |
|---|---|
| Danger | Only for actions that permanently delete or destroy data. Two-step escalation: medium-emphasis danger trigger → confirmation dialog with high-emphasis danger button naming exactly what will be lost. Never one-step destruction; never danger for non-destructive actions (e.g., sign out). |
| Low-emphasis danger (ghost danger) | Destructive actions needing less visual weight (single reference system). |

### Size (buttons)

Size is a **derived decision** — pair it with the surrounding components, never pick by taste:

| Conceptual size | Pairing / use |
|---|---|
| Large | High-emphasis CTAs, dense toolbars; productive contexts pair with ~14px body copy, expressive/marketing contexts with ~16px body copy |
| Medium | Default; pairs with default-height (~40px) input fields |
| Small | Compact rows, secondary actions, tight layouts; pairs with compact (~32px) input fields |
| Extra small | Inline/supporting actions or severely limited vertical space — never below the minimum touch target |
| Extra large / full-bleed | Only when the button bleeds to the edge of large or full-screen containers (single reference system) |

### Width

- **Hug (auto):** default; width fits content.
- **Fill (full-span):** dialogs, side panels, small cards/tiles, or any container that demands full-span. Internal alignment changes in fill mode (see Placement).

### Content slots (buttons)

| Combination | Use when |
|---|---|
| Label only | Default |
| Leading icon + label | The icon reinforces the label's meaning |
| Label + trailing icon | The icon signals what happens next or that more options exist (down-caret = opens a menu) |
| Icon only | Only with universally recognizable artwork, and with background protection (secondary treatment) by default |

### Links

- **Variant:** standalone (alone/after content, no default underline, optional icon) vs inline (in running text, always underlined, never an icon).
- **Size:** match the size of the surrounding text.
- **Styling:** distinguish from plain text by weight + underline — never by color alone (accessibility).

### Menu triggers and menus

| Component | Allowed trigger emphasis | Notes |
|---|---|---|
| Menu button | High, low, or minimal emphasis (primary/tertiary/ghost equivalents), always with caret icon | Page headers |
| Combo button | High emphasis only | Default action left, chevron icon button right |
| Overflow menu | Minimal emphasis (ghost), icon-only "more" glyph | Rows and cards |

- **Menu item height** must equal the trigger button height (the DS's size scale, e.g., 24/32/40/48px equivalents).
- **Timed button presets:** short ≈ 30s, medium ≈ 45s, long ≈ 75s; custom never below 15s; never under 10s. Choose by how much content the user must read and decide on.

---

## Placement and layout

- **One primary action per screen.** Exception: multipanel web tools target one primary per visible panel.
- **Button group alignment is contextual** (single reference system; validate against the host DS): left-justified for banner CTAs, in-page forms, and buttons nested in cards/tiles; right-justified in inline notifications, data tables, wizards, and single-button dialogs; full-span in dialogs, side panels, and small tiles.
- **Internal alignment divergence (recorded, do not resolve silently):** one reference system left-aligns the label inside the button (icon right; centered only for icon-only); the other centers label + leading icon in full-width buttons and pins the trailing icon to the edge. Follow the host system's convention; treat as a project decision.
- **Responsive baseline:** below a narrow-viewport breakpoint (~600px) the button grows to fill the container width; at or above it, the button keeps its size and aligns to the leading side.
- **Floating buttons over content** must be elevated above the page surface to separate from the background; shadow optional.
- **Menus:** most-used options first; group related items with dividers when the list grows; the destructive item is separated by a divider and placed last. Menu width stays within the DS's min/max container bounds (reference values: 160–288px).
- **Overflow menu trigger** aligns to the right edge of its row or card.
- **Combo button:** default action on the left, chevron icon button on the right.
- **Menu button and combo button** typically live in page headers; overflow menus in rows and cards.
- **Links:** prefer placing the link (or a button) below the paragraph instead of mid-sentence; standalone links sit alone or immediately after content, left-aligned.
- **Dismissive actions** (cancel) as low emphasis, next to or below the primary — never visually competing with it.
- **Outline-style buttons** (if present) only inside button groups; all buttons in a group share the same width.

---

## Content rules

- **Button label:** concise, action-focused; states exactly what happens on press, even for mere acknowledgment. Prefer `{verb} + {noun}` when it adds clarity ("Create access group"). Sentence case.
- **Link label:** describes the destination, phrased as a sentence or part of one ("See trip details") — never a bare action verb.
- **Menu button items:** do not repeat the trigger's shared verb in each item. Trigger "Create" → items "User", "Organization", not "Create user".
- **Destructive confirmation:** the dialog message names exactly what will be deleted.
- **Disabled buttons:** avoid as a validation mechanism; if unavoidable, accompany with helper text or a tooltip explaining why and how to enable.
- **Timed button:** always show an explicit numeric countdown of remaining time, exposed to assistive technology — never rely on a visual progress indicator alone. A two-line layout is reserved strictly for localization and dynamic type, never aesthetics.
- **Links in sentences:** link the whole sentence rather than a fragment — word order is language-specific, and linked fragments translate poorly and hinder screen-reader navigation. Use inline links sparingly; too many degrade scannability.
- **Link distinction:** weight + underline, never color alone; inline links are always underlined (standalone links exempt in default state).
- **Icon semantics:** leading icon reinforces the label; trailing icon signals what comes next or that more options exist (down-caret = menu).

---

## Behavior and interaction conventions

### Buttons

- Keyboard activation: Enter and Space when focused; pointer: click anywhere in the container.
- When a dialog opens, the primary button receives focus (recorded as one reference system's convention; the host DS's focus policy wins). **Exceptions:** when the dialog contains an input-accepting element, initial focus goes to the first one (see the overlays playbook, `ACC-MODAL-002`); when the primary action is destructive or irreversible, initial focus goes to the least destructive control (for example Cancel), as the WAI-ARIA Authoring Practices prescribe for alert dialogs, so Enter cannot trigger the destructive action by accident.
- Inline loading state: while the action processes, the button shows a loading indicator and is disabled against repeat presses (prevents duplicate submissions).
- Avoid disabled-as-validation: keep the button enabled and surface inline errors with correction guidance on attempted submit.
- Minimum target size: WCAG 2.2 SC 2.5.8 Target Size (Minimum), level AA, requires at least 24×24 CSS px, with exceptions (enough spacing around the target, an equivalent control elsewhere, a target inline in text, a size set by the user agent, or a presentation that is essential). SC 2.5.5 Target Size (Enhanced), level AAA, asks for 44×44 CSS px. The reference systems set larger values than WCAG does: ≥ 48×48px on touch devices and ≥ 28×28px on pointer-driven web. Treat 48 and 28 as reference-system values to map to the target DS's size tokens, not as WCAG requirements.
- Responsive: scales to container width below the narrow breakpoint; fixed size and leading alignment above it (inherited by timed button).

### Links

- States: enabled/default, hover, focus, active/pressed, visited (and disabled where the DS defines it).
- Width equals the text; on reaching container width, text wraps with hyphenation.

### Menus

- Open by click on the trigger, or Tab + Enter; on open, focus lands on the first item.
- Keyboard contract: Up/Down arrows navigate; Enter selects/deselects; Enter or Right arrow opens a submenu on caret items; Escape closes; click outside closes.
- Menu item states: enabled, hover, focus, danger-hover (destructive item), disabled.
- The menu container shows a scroll indicator when the list exceeds the container height.
- Submenus: maximum one nesting level; the parent item carries a caret indicator.

### Combo button

- Click on the main segment runs the default action; click on the chevron opens the menu; tab order focuses the main button first, then the chevron.

### Timed button

- Two execution paths, same outcome: proactive press before the timer ends (reinforces user control) or timeout auto-execution at zero.
- Time management: provide a visible mechanism to extend the timer and/or a product- or system-level preference to lengthen or disable timers.
- Duration: keep the button and its container on screen at least 15–20 s; absolute minimum 15 s; never under 10 s (error spikes). People with physical, visual, auditory, or cognitive disabilities, and screen-reader users, need more time to orient, read, and decide.
- Bind only to optional actions: not interacting must never degrade service quality or harm the user.

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Place several primary buttons on one screen, or two high-emphasis buttons in a group | One primary per screen (or per panel); pair high with medium emphasis | Multiple primaries destroy hierarchy — the user cannot tell the main action |
| Render a bare icon as a button | Icon button with background protection (secondary treatment) | An unboxed icon is not perceived as pressable; smaller perceived target |
| Style dismissive actions (cancel, skip) as secondary with background | Tertiary/ghost, no background | The escape route must not compete with the primary action |
| Apply danger styling to non-destructive actions (e.g., sign out) | Standard button; reserve danger for permanent data deletion | False alarms devalue the destructive signal |
| Execute a destructive action in one step | Two steps: medium-emphasis danger trigger → confirmation dialog (high-emphasis danger) naming what is deleted | Prevents irreversible loss from an accidental press |
| Disable a button to signal missing input, without explanation | Keep enabled + inline error with correction guidance; if disabling is mandatory, add helper text/tooltip | A mute disabled button tells the user neither what is missing nor how to fix it |
| Use a button to navigate to another page/site | Link | Buttons act; links navigate — labels and expectations follow |
| Use link styling for actions (save, edit, cancel) | Button | Link treatment promises navigation; acting instead breaks expectation |
| Distinguish links by color alone | Weight + underline (inline links always underlined) | Users with limited color perception cannot detect color-only links |
| Wrap an image in a link | Clickable tile/card component | An image-link lacks clear interaction affordance |
| Add an icon to an inline link | Icons only on standalone links (launch = external, arrow = internal) | Icons break the reading flow of a paragraph |
| Saturate text with inline links or link mid-sentence fragments | Sparingly; link the full sentence or place the link below the paragraph | Scannability, translation (word order varies by language), screen-reader navigation |
| Communicate a timed button's remaining time only visually | Numeric countdown exposed to assistive tech, plus the visual overlay | Visual-only progress is inaccessible |
| Use the timed button's two-line layout for looks | Reserve it for localization and dynamic type only | Layout exception, not a style option |
| Set timers under 10 s, or attach timers to mandatory/critical actions | ≥ 15 s minimum (presets ~30/45/75 s), keep on screen 15–20 s, offer extension; optional actions only | Short or mandatory timeouts exclude users who need more time and spike errors |
| Repeat the trigger's verb in every menu-button item | Verb on the trigger ("Create"); object only on items ("User", "Team") | Redundancy lengthens labels without adding information |
| Nest multiple submenu levels | Max one level; restructure or group with dividers | Deep nesting is hard to traverse with pointer and keyboard |
| Mix the destructive item among other menu options | Divider + last position + danger state | Isolates the dangerous action from accidental presses |
| Show > 3 buttons in a group, or buttons of unequal widths | > 3 actions → menu button; equal widths within a group | More than three exposed actions overload scanning; uneven widths break it |

---

## Machine rules

Canonical YAML per the standard (section 6). Generalized: `component` values are the generic family names above — resolve them to the target DS's real components via its component map. Per the evidence policy (standard §7.2), rules backed by a **single** reference system carry `evidence: recommended`, `source_label: pattern-derived (single reference system)`, and any `error` among them must be **enforced as `warning`** until the target DS confirms them; the severity below reflects the source strength.

```yaml
- id: CARD-BTN-001
  type: cardinality
  title: "Single primary button per screen"
  selector: { component: button, variant: primary, context: { scope: screen } }
  constraint: { op: max_count, value: 1 }
  exceptions:
    - "multipanel web tools: one primary per visible panel"
  rationale: "Multiple primaries destroy hierarchy and obscure the main action."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  autofix: "demote extra primaries to secondary"
  tags: [hierarchy, action]

- id: CARD-GRP-001
  type: cardinality
  title: "At most one high-emphasis button per group"
  selector: { component: button-group }
  constraint: { op: max_count, value: 1, of: high-emphasis-children }
  rationale: "Two equal-emphasis buttons erase relative importance; pair high with medium."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [hierarchy]

- id: THR-GRP-001
  type: threshold
  title: "Button group switches to menu button above 3 actions"
  selector: { component: button-group }
  constraint: { op: switch_to, component: menu-button, when: { actions_count: ">3" } }
  rationale: "More than three exposed actions overload scanning."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [layout]

- id: COMP-GRP-001
  type: composition
  title: "Equal-width buttons within a group"
  selector: { component: button-group }
  constraint: { op: requires, pattern: equal-child-widths }
  rationale: "Uneven widths break scanning consistency within the group."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [layout]

- id: SUBST-BTN-001
  type: substitution
  title: "No button for pure navigation"
  selector: { component: button, context: { intent: navigation } }
  constraint: { op: forbids, usage: "navigating to a page, site, or section without mutating state" }
  alternatives: [link]
  rationale: "Buttons execute; links navigate. Labels follow suit (verb vs destination)."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [routing]

- id: SUBST-LNK-001
  type: substitution
  title: "No link for state-mutating actions"
  selector: { component: link, context: { intent: action } }
  constraint: { op: forbids, usage: "saving, sending, editing, canceling, or mutating data/state" }
  alternatives: [button]
  rationale: "Link styling promises navigation; acting instead breaks user expectation."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [routing]

- id: PAIR-BTN-001
  type: pairing
  title: "Danger variant only on permanently destructive actions"
  selector: { component: button, variant: danger }
  constraint: { op: requires, usage: "permanent deletion or destruction of data" }
  rationale: "Danger styling on innocuous actions (sign out) creates false alarms and devalues the signal."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [semantics, severity-mapping]

- id: BEH-BTN-001
  type: state-behavior
  title: "Destructive flow requires two-step confirmation"
  selector: { component: button, variant: danger, context: { intent: destructive } }
  constraint: { op: requires, companion: confirmation-dialog, pattern: "medium-emphasis danger trigger -> high-emphasis danger confirm naming what is deleted" }
  rationale: "Prevents irreversible data loss from an accidental press."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [safety]

- id: BEH-BTN-002
  type: state-behavior
  title: "Disabled-as-validation discouraged"
  selector: { component: button, props: { disabled: true } }
  constraint: { op: requires, companion: explanation, when: { reason: missing-input } }
  exceptions:
    - "if disabling is unavoidable, helper text or tooltip must state why and how to enable"
  rationale: "A mute disabled button communicates neither what is missing nor how to fix it; prefer enabled + inline error."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [validation, accessibility]

- id: A11Y-TGT-001
  type: accessibility
  title: "Minimum target size (WCAG 2.2 AA)"
  selector: { component: [button, icon-button, timed-button, menu-item] }
  constraint: { op: within, min: "24x24px" }
  exceptions:
    - "spacing: a 24px circle centered on the target's bounding box does not intersect another target's circle"
    - "equivalent control, target inline in text, size set by the user agent, or essential presentation"
  rationale: "Every user must be able to hit the target."
  severity: error
  evidence: recommended
  source_label: "WCAG 2.2 SC 2.5.8 Target Size (Minimum), level AA"
  tags: [accessibility]

- id: A11Y-TGT-002
  type: accessibility
  title: "Reference-system target sizes by input mode"
  selector: { component: [button, icon-button, timed-button, menu-item] }
  constraint: { op: within, touch: { min: "48x48px" }, pointer: { min: "28x28px" } }
  rationale: "Larger targets are easier to hit; these are reference-system values, not WCAG requirements (WCAG 2.2 AAA, SC 2.5.5, asks for 44x44px)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system); not a WCAG value"
  tags: [accessibility]

- id: COMP-ICO-001
  type: composition
  title: "Icon-only buttons carry background protection"
  selector: { component: icon-button }
  constraint: { op: requires, pattern: visible-container-background, default-variant: secondary }
  rationale: "A bare icon is not perceived as pressable; the background adds visibility and accessibility."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [affordance]

- id: PAIR-BTN-002
  type: pairing
  title: "Dismissive actions use lowest emphasis"
  selector: { component: button, context: { intent: dismissive } }
  constraint: { op: one_of, variant: [tertiary, ghost] }
  rationale: "The escape action must not compete visually with the primary."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [hierarchy]

- id: PLACE-BTN-001
  type: placement
  title: "Outline variant only inside button groups"
  selector: { component: button, variant: outline }
  constraint: { op: requires, companion: button-group-parent }
  rationale: "The source system restricts outline styling to grouped contexts."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [placement]

- id: CONT-BTN-001
  type: content
  title: "Button label: sentence case, verb+noun, concise"
  selector: { component: button, props: { slot: label } }
  constraint: { op: matches, formula: "{verb} {noun}", case: sentence, max_words: 3 }
  rationale: "The label announces exactly what happens on press."
  severity: warning
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [microcopy]

- id: PLACE-BTN-002
  type: placement
  title: "Internal label alignment — project decision"
  selector: { component: button, props: { slot: label } }
  constraint: { op: one_of, align: [left-with-trailing-icon-right, centered-with-trailing-icon-pinned] }
  rationale: "The two reference systems diverge on label alignment in wide buttons; adopt the host system's convention."
  severity: info
  evidence: needs_validation
  source_label: "design owner decision (recorded divergence)"
  tags: [layout, divergence]

- id: BEH-DLG-001
  type: state-behavior
  title: "Dialog open focuses the primary button"
  selector: { component: dialog, context: { event: open } }
  constraint: { op: focus, target: primary-button }
  exceptions:
    - "dialog contains an input-accepting element: initial focus goes to the first one (ACC-MODAL-002 in the overlays playbook)"
    - "destructive or irreversible primary action: initial focus goes to the least destructive control (e.g. Cancel), per the WAI-ARIA Authoring Practices alertdialog pattern"
  rationale: "Keyboard efficiency on dialog entry (one source; host DS focus policy prevails)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [focus, keyboard]

- id: BEH-BTN-003
  type: state-behavior
  title: "Loading state disables the button"
  selector: { component: button, context: { state: loading } }
  constraint: { op: requires, prop: { disabled: true } }
  rationale: "Prevents duplicate submissions while the action processes."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [state]

- id: A11Y-LNK-001
  type: accessibility
  title: "Links never distinguished by color alone"
  selector: { component: link }
  constraint: { op: requires, pattern: "non-color distinction (weight and/or underline; underline mandatory on inline variant)" }
  rationale: "Users with limited color perception cannot detect color-only links."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"
  tags: [accessibility]

- id: COMP-LNK-001
  type: composition
  title: "Inline links carry no icon"
  selector: { component: link, variant: inline }
  constraint: { op: forbids, element: icon }
  rationale: "Icons break the paragraph's reading flow; icons belong to standalone links."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition]

- id: SUBST-LNK-002
  type: substitution
  title: "No image-as-link"
  selector: { component: link, context: { content: image } }
  constraint: { op: forbids, usage: "wrapping an image as the sole link content" }
  alternatives: [clickable-tile]
  rationale: "An image-link lacks clear interaction affordance."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [affordance]

- id: CONT-LNK-001
  type: content
  title: "Link whole sentence or place below paragraph"
  selector: { component: link, variant: inline }
  constraint: { op: forbids, pattern: mid-sentence-fragment-link }
  exceptions:
    - "if inline is unavoidable, link the complete sentence"
  rationale: "Word order is language-specific; linked fragments translate poorly and hinder screen readers."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [microcopy, i18n, accessibility]

- id: THR-TMB-001
  type: threshold
  title: "Timed button minimum duration"
  selector: { component: timed-button }
  constraint: { op: within, min: 15, unit: seconds, hard_floor: 10 }
  exceptions:
    - "recommended presets: 30 / 45 / 75 seconds; container stays on screen >= 15–20 s"
  rationale: "Shorter timers exclude users with disabilities and spike error rates."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [timing, accessibility]

- id: A11Y-TMB-001
  type: accessibility
  title: "Numeric countdown exposed to assistive tech"
  selector: { component: timed-button }
  constraint: { op: requires, element: numeric-countdown-label, exposure: assistive-technology }
  rationale: "Visual-only progress indicators are inaccessible to low-vision and cognitively burdened users."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [accessibility]

- id: COMP-TMB-001
  type: composition
  title: "Timed buttons attach to optional actions only"
  selector: { component: timed-button }
  constraint: { op: requires, context: { action-optional: true } }
  rationale: "Auto-execution without consent is acceptable only when skipping causes no harm or degradation."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [safety]

- id: BEH-TMB-001
  type: state-behavior
  title: "Time extension mechanism available"
  selector: { component: timed-button }
  constraint: { op: requires, element: [extend-time-action], or: product-level-timer-preference }
  rationale: "Users who need more time must be able to get it (accessibility requirement)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [accessibility, timing]

- id: CONT-TMB-001
  type: content
  title: "Two-line layout restricted to localization and dynamic type"
  selector: { component: timed-button, props: { layout: two-line } }
  constraint: { op: requires, context: { trigger: [localization-overflow, dynamic-type] } }
  rationale: "The two-line layout is a functional exception, not a style option."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [layout, i18n]

- id: THR-MNB-001
  type: threshold
  title: "Menu-button menus stay short"
  selector: { component: menu-button, props: { slot: menu } }
  constraint: { op: max_count, value: 4, of: menu-items }
  rationale: "Trigger-attached menus must scan in a glance (source states fewer than five items)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [cardinality]

- id: THR-MNU-001
  type: threshold
  title: "Context menus capped at 12 items"
  selector: { component: menu, context: { trigger: context } }
  constraint: { op: max_count, value: 12, of: menu-items }
  rationale: "Cognitive-load cap for right-click menus."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [cardinality]

- id: DIM-MNU-001
  type: dimension
  title: "Menu width bounds"
  selector: { component: menu }
  constraint: { op: within, min: 160, max: 288, unit: px }
  rationale: "Source-defined default min and max container width; remap to the host DS's spacing scale."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [dimension]

- id: PAIR-MNU-001
  type: pairing
  title: "Menu item height equals trigger height"
  selector: { component: [menu, menu-button] }
  constraint: { op: pairs, map: { trigger-height: menu-item-height } }
  rationale: "Dimensional coherence between trigger and surface (size scale: e.g., 24/32/40/48px)."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [dimension, pairing]

- id: PLACE-MNU-001
  type: placement
  title: "Frequent items first; group with dividers"
  selector: { component: menu }
  constraint: { op: order, by: usage-frequency-desc, group_with: dividers }
  rationale: "Minimizes time to locate common actions."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [placement]

- id: PLACE-MNU-002
  type: placement
  title: "Destructive menu item last and separated"
  selector: { component: menu-item, props: { danger: true } }
  constraint: { op: position, region: end-of-menu, preceded_by: divider }
  rationale: "Isolates the dangerous action from accidental presses."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [placement, safety]

- id: COMP-MNU-001
  type: composition
  title: "Submenu depth capped at one level"
  selector: { component: menu }
  constraint: { op: within, max: 1, unit: submenu-levels }
  exceptions:
    - "items owning a submenu must show a caret indicator"
  rationale: "Multi-level nesting is hard to traverse with pointer and keyboard."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition]

- id: BEH-MNU-001
  type: state-behavior
  title: "Menu keyboard contract"
  selector: { component: menu }
  constraint:
    op: cycle
    open: "click trigger or Tab+Enter; focus first item on open"
    keys: "ArrowUp/ArrowDown navigate; Enter selects; Enter/ArrowRight opens submenu; Escape closes"
    dismiss: "click outside closes"
  rationale: "Standard accessible-menu keyboard contract."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [keyboard, accessibility]

- id: COMP-CMB-001
  type: composition
  title: "Combo button: high emphasis only, fixed structure"
  selector: { component: combo-button }
  constraint: { op: requires, variant: primary-equivalent, structure: "default action left + chevron icon button right", tab_order: "main button first, then chevron" }
  rationale: "Source restricts the trigger type and focus order."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, keyboard]

- id: COMP-OVF-001
  type: composition
  title: "Overflow trigger: ghost icon-only, right-aligned"
  selector: { component: overflow-menu, props: { slot: trigger } }
  constraint: { op: requires, variant: ghost-equivalent, content: icon-only-more-glyph, position: right-edge-of-row-or-card }
  rationale: "Source restricts the overflow trigger's style and placement."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition, placement]

- id: COMP-MNB-001
  type: composition
  title: "Menu button allowed trigger types"
  selector: { component: menu-button, props: { slot: trigger } }
  constraint: { op: one_of, variant: [primary-equivalent, tertiary-equivalent, ghost-equivalent], requires: caret-icon }
  rationale: "Source enumerates the valid trigger emphasis levels."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [composition]

- id: CONT-MNB-001
  type: content
  title: "Menu items do not repeat the trigger's verb"
  selector: { component: menu-button, props: { slot: menu-item-label } }
  constraint: { op: forbids, pattern: trigger-verb-prefix }
  rationale: "Redundancy lengthens labels without adding information."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [microcopy]

- id: BEH-BTN-004
  type: state-behavior
  title: "Button keyboard activation"
  selector: { component: button }
  constraint: { op: requires, keys: [Enter, Space], pointer: click-anywhere-in-container }
  rationale: "Universal activation contract for buttons."
  severity: error            # enforce as warning until host DS confirms (single source)
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [keyboard, accessibility]

- id: PLAT-BTN-001
  type: platform-context
  title: "Narrow-viewport button scaling"
  selector: { component: [button, timed-button], context: { breakpoint: { max: 599 } } }
  constraint: { op: requires, pattern: fill-container-width }
  exceptions:
    - "at or above the breakpoint: keep intrinsic size, align to leading side"
  rationale: "Source-defined responsive behavior; remap the breakpoint to the host DS grid."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [responsive]
```

---

## Designer validation points

These decisions are **product intent**, not pattern knowledge. They always require design-owner validation (`needs_validation`, "design owner decision") before a builder agent commits them:

1. **Which action is primary** on each screen/panel — the pattern caps the count at one, but only the product knows which one it is.
2. **What counts as destructive** — the danger variant and the two-step confirmation flow apply only to actions the product deems permanently destructive; classify each action explicitly.
3. **Internal label alignment in wide buttons** — recorded divergence between reference systems (left-aligned vs centered); resolve once as a system-level token/decision.
4. **Initial focus target on dialog open** — primary-button focus is a single-source convention; confirm against the host DS's focus policy and accessibility audit. Destructive dialogs follow the least-destructive-control exception in `BEH-DLG-001`.
5. **Button group alignment per context** (left / right / full-span) — the contextual mapping comes from one reference system; verify it matches the host product's layout grammar.
6. **Timed button adoption at all** — whether any flow qualifies as "optional + time-critical + harmless on timeout" is a product judgment; the timer durations and the extension/disable preference need product and accessibility sign-off.
7. **Whether opening overlays is button or link work** — adopt the majority position (button) but record the host system's stance, given the documented divergence.
8. **Platform scope** — the "links are primarily web; mobile favors buttons" guidance must be checked against the product's actual platform mix.
9. **Brand/expressive button variants** (on-brand, expressive sizes) — existence and usage contexts are entirely brand decisions.
10. **Exact numeric values** — breakpoints (~600px), menu width bounds (160–288px), menu item caps (<5 trigger menus, ≤12 context menus), and size pairings (32/40px fields, 14/16px body copy) are reference values; remap to the host DS's scales and confirm.
11. **Runtime/interaction behaviors** (keyboard contracts, focus order, loading lockout, screen-reader exposure of countdowns) — serialized as rules but require runtime/accessibility validation before being enforced as `error`.
