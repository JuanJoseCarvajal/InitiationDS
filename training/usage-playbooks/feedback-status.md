# Usage playbook: feedback-status

Cross-DS guidance for the family of components that **communicate the result of an action, the state of a process, or the status of an object** — the feedback-and-status layer. Patterns are generalized from two anonymized public design systems (**reference system A** and **reference system B**) and written against concepts (hierarchy, leading content, status color, dismissal timing) so they map onto any concrete component regardless of prop names. Evidence and severity follow the project usage standard; pattern-derived rules ship as `recommended` or `needs_validation`, never as silent fact.

---

## Scope

This family answers one of three questions for the user: *Did my action work? Is something happening right now? What is the status of this thing?* Recognize a component as part of this family by **role**, not by its name.

**Generic members covered**

| Sub-group | Role | Typical names in arbitrary DSs |
|---|---|---|
| Transient action feedback | Confirms an action just completed; auto-dismisses | snackbar, toast, transient notification |
| In-context status message | Reports the state of an action inside a task flow; persists | inline notification, message, alert |
| Actionable message | A status message carrying exactly one resolving action | actionable notification, action alert |
| Pre-task context | Important info loaded with the page, before the task starts | callout, info panel, contextual note |
| System-wide message | Global, system-originated message (offline, maintenance) | system banner, global banner |
| Promotional / engagement card | Proactive campaign snapshot with art + CTA | message card, promo card, feature card |
| Empty / zero state | What to show when a container has no content | empty state, blank slate, zero state |
| Count / presence indicator | A small mark anchored to a parent signaling count or novelty | notification badge, hint badge, dot, status dot |
| Keyword / status chip | A keyword assigned to an object to identify, categorize, or filter | tag, chip, label, pill |
| Loading indicator (local) | Feedback that one specific action is in progress | inline loading, button spinner |
| Loading indicator (page/section) | Indeterminate wait for a page or section | loading spinner, activity indicator |
| Structural placeholder | Progressive load when incoming structure is known | skeleton, shimmer, placeholder |

**How to classify an unknown component**

- **By name/alias.** Treat `toast ≈ snackbar ≈ transient notification`, `chip ≈ tag ≈ pill`, `dot ≈ hint badge`, `blank slate ≈ empty state` as the same role. Aliases vary; role does not.
- **By trigger origin.** User action → transient feedback or inline notification. System → system banner or message card. Container has no data → empty state. Async operation running → a loading indicator.
- **By props.** A `status`/`severity` enum (info/success/warning/error) plus an auto-dismiss timer → transient or inline notification. A `count`/`dot` prop anchored to a parent → badge. A `dismissible`/`selectable` prop on a small keyword element → tag. A `variant` of `top`/`trailing` artwork with a CTA → message card.
- **By persistence.** Auto-dismisses → transient feedback. Stays until resolved → inline notification or callout. Never dismissible → callout.

Out of scope: dialogs, modals, tooltips, progress bars, and banners are referenced as **alternatives** but documented in their own families (overlay, content, progress).

---

## Decision model

### When to use each member

- **Transient feedback (snackbar/toast).** Use for lightweight confirmation immediately after a user action — success acknowledgements, follow-ups, "copied" style acks. It is ephemeral and non-modal; it confirms an event without interrupting the flow.
- **Inline status notification.** Use inside a task flow to report the state of an action, placed at the top of the main content area near the related elements. It stays in context and remains visible until resolved.
- **Actionable notification.** Use when the message needs exactly one interactive element that lets the user resolve what was reported. It takes focus on trigger, so reserve it for cases that genuinely require interaction.
- **Callout (pre-task context).** Use to surface important information that loads with the page **before** the user starts a task — contextual, persistent, non-dismissible. Supports informational and warning only.
- **System banner.** Use for global, system-originated messages (offline, maintenance) that do not derive from a user action and must persist across the app.
- **Message card.** Use as a snapshot preview of a campaign message that invites a tap to see more — engagement, brand campaigns, feature upsell, loyalty, promotions. Optimized for headline + paragraph + CTA + art.
- **Empty state.** Use when a container has no content to show: first-run/onboarding, a successfully cleared queue, errors (system error, 404), or searches/filters with no results. Its job is to keep the user moving with confidence instead of leaving an unexplained gap.
- **Notification badge.** Use when the user needs a concrete, actionable count of pending items. The number conveys magnitude and urgency.
- **Hint badge (dot).** Use as a subtle signal that something changed or for a presence state (online, offline, unread), without emphasizing quantity.
- **Tag/chip.** Use to show status, key properties, or categories of an object; to filter data; to drive decisions in chat flows; or for user-generated labels.
- **Inline loading.** Use for any single action that cannot run instantly and needs short processing (create, update, delete) or when refreshing small amounts of data. Gives localized "this action is in progress" feedback.
- **Loading spinner (page/section).** Use when fetching data or running a slow computation where the expected wait **exceeds 3 seconds**, scoped to a page or a key section. Below that threshold the indicator flickers and adds noise. For a process the system advances (upload, save, download), the spinner covers waits from over 3 s up to about 5 s; longer waits move to a progress bar or circle (see `THR-BAR-001` in the progress-loading playbook, which owns the wait bands).
- **Skeleton.** Use for full-page loads or progressive content reveal where the incoming structure is known; it is perceived as faster than a spinner.

Notifications of all kinds are disruptive by design — **use them sparingly**; every one competes for attention, and excess breeds message-blindness.

### X-vs-Y comparisons

Tag vs badge — the most-confused pair in this family.

| Criterion | Tag / chip | Badge |
|---|---|---|
| Interactivity | Static **or** actionable | Static only |
| States | enabled, hover/pressed, active, disabled | none |
| Hierarchy | primary / secondary / tertiary | single |
| Sizes | small / medium / large | small / medium |
| Shape | rectangle | dot, circle, pill |
| Color | full primitive palette | semantic brand colors |
| Content | numbers, letters, icons | numbers, icons only |
| Anchoring | inline, absolute over an asset, or in layout flow | always anchored to a parent |
| Use when | Show status/properties/categories of an object, or enable filtering, possibly interactive | Indicate notifications, pending counts, or presence — always on a parent |

| Pair | Use the first when | Use the second when |
|---|---|---|
| **Transient feedback vs system banner** | Ephemeral feedback to an action the user just performed | Global system message (offline, maintenance), not action-derived |
| **Transient feedback vs message card** | Confirm/inform the result of a just-run action (reactive) | System proactively starts a campaign/upsell/loyalty message |
| **Transient feedback vs banner** | Passive acknowledgement in neutral gray, no semantic color | Semantic color or a more persistent contextual message is needed |
| **Inline notification vs transient toast** | Status must stay visible beside the flow content until resolved | A brief peripheral notice that may self-dismiss without blocking layout |
| **Callout vs inline notification** | Important info the user must see **before** starting, non-dismissible | Result/state of an action already taken, including success and error |
| **Loading spinner vs skeleton** | Indeterminate wait > 3 s on an action, section, or slow computation | Full-page load or progressive reveal of known structure |
| **Inline loading vs loading spinner** | One concrete action processes in place, with success/error feedback | A whole page or key section is loading and must be blocked/signaled |
| **Notification badge vs hint badge** | The exact count of pending items matters to the user | Only signaling novelty/presence (online, unread), no quantity |
| **Empty state vs transient feedback** | The container has no data to show (first run, cleared, no results, load fail) | A discrete action just occurred and merits transient confirmation |
| **Message card vs banner** | Campaign content with art + CTA where brand aesthetic is deliberate | Utility messages that must not be ignored as "ad-looking" |

### Decision tree (text)

1. **Is something loading?**
   - One specific action in place → **inline loading**.
   - Whole page/section, structure known → **skeleton**.
   - Whole page/section, indeterminate, > 3 s → **loading spinner**.
2. **Is the container empty (no data to show)?** → **empty state** (pick illustration color by case).
3. **Is this feedback to a user action?**
   - Quick, ephemeral, no semantic color needed → **transient feedback (snackbar/toast)**.
   - Must stay in the task flow until resolved → **inline notification** (add one action → **actionable notification**).
4. **Is this important context the user needs before the task, non-dismissible?** → **callout**.
5. **Is this a global system event (offline, maintenance)?** → **system banner**.
6. **Is the system proactively promoting something (campaign, upsell, loyalty)?** → **message card** (utility-flavored → contextual **banner** instead).
7. **Is this a small status mark on a parent element?**
   - Count matters → **notification badge**.
   - Only novelty/presence → **hint badge**.
8. **Is this a keyword describing/categorizing/filtering an object?** → **tag/chip**.

---

## Variant and size selection

Map these concept-level criteria onto whatever variant/prop names the target DS uses.

### Notification variant (by relationship to the task)

| Concept variant | Choose when |
|---|---|
| In-context (inline) | Belongs to a task flow; stays beside related content until resolved; never auto-dismisses |
| Transient (toast) | Short, non-modal, time-based; may self-dismiss (~3 to 7 s by message length) and stack in a top corner |
| Actionable | User must act directly from the message; exactly one action allowed |
| Pre-task (callout) | Important context to read before starting; persistent, non-dismissible; informational/warning only |

### Status (semantic color) — fixed mapping

| Status | Color | Availability |
|---|---|---|
| Informational | blue | all variants |
| Success | green | in-context, transient, actionable (not callout) |
| Warning | yellow | all variants |
| Error | red | in-context, transient, actionable (not callout) |

Contrast modifier: **high-contrast** (solid color fill, light text) for maximum prominence; **low-contrast** (tinted background, dark text) for softer page integration.

### Tag hierarchy and variant

- **Hierarchy** (emphasis axis): *primary* = maximum emphasis, use very sparingly, never in large groups; *secondary* = medium, suitable for property groups; *tertiary* = minimal, background metadata in dense lists.
- **Functional variant** (one per tag): *read-only* (categorize only), *dismissible* (active filters or user-generated content removable individually), *selectable* (toggle to filter or decide in chat), *operational* (reveal overflow/extra tags in a popover or detail view, showing the hidden count).
- **Size:** *small* for condensed/inline spaces (no decorative icon at this size); *medium* default and most common; *large* when tags are the page's main task or sit beside ~32 px-tall components.

### Badge type, size, color

- **Type:** *notification badge* (circle with number/icon) when a concrete count or actionable state must be shown; *hint badge* (contentless dot) when only signaling change or presence.
- **Size:** small (≈16×16) or medium (≈20×20), chosen by the parent element's size.
- **Color:** *accent* (recommended) for new activity / general notifications / unread; *success* for positive or completed/active states; *warning* for attention/caution; *error* for failed states; *on-brand* when placed over brand-colored surfaces.

### Empty-state illustration color (by case)

| Case | Color |
|---|---|
| First run / onboarding | black/neutral |
| Success / cleared queue | green |
| Warning | yellow |
| Failure (system error, no results) | red |

### Loading spinner size

- **Large (default):** full-screen takeovers — pair with a semi-transparent overlay that blocks interaction.
- **Small:** contextual/localized load inside one UI element, no overlay.

### Message-card artwork position

- **Trailing:** side art with fixed width (default ~112 px); height follows content.
- **Top:** full-width art (device width minus insets) with fixed height (default ~132 px).
- In a carousel, **all cards must use the same artwork variant** to keep heights uniform.

### Transient-feedback leading/trailing content

- **Leading:** an icon or progress spinner (~24 px), or a photo (~48 px), to reinforce state (loading/success/warning/failure) or identify the affected object.
- **Trailing:** a single tertiary text or icon button — cancel a load, undo the just-done action, retry a failed one, or link to a full list.

---

## Placement and layout

- **Transient feedback — one at a time.** Only one visible; queue additional ones and show the next on dismissal. It overlays content and follows the user across forward/back navigation until it expires.
- **Transient feedback — position by viewport.** Narrow (≤ 600 px): top-center, pinned under the status bar, width = 100% minus 8 px each side. Wide (> 600 px): top-center, 16 px below the top navigation, min-width 320 px / max-width 540 px. Alternate positions (corners, bottom-center) are **desktop-web only**.
- **Toast (peripheral).** Slides in/out from the top-right corner; new ones stack on top and older ones descend until dismissed.
- **Inline notification.** Top of the main content area, adjacent to the related content (below a form, above a table, inside a panel).
- **Callout.** Loads with the page content in its pre-task contextual position.
- **Empty state.** Centered in its container at every viewport. Width: narrow (< 600 px) = device width minus 36 px each side; medium grids (600–1135 px) = 472 px; large grids (≥ 1136 px) = 536 px — both with 36 px internal padding and typography scaled per breakpoint.
- **Badge.** Always anchored to a parent (tab, avatar, list item); never placed standalone in the layout.
- **Tag.** May be absolutely positioned over an asset, inline with content, or occupy layout space. Grouped tags stack horizontally; in narrow viewports the **group** (never an individual tag) wraps to the next row. Dismissible tags sit near or inside the input control that adds/removes them.
- **Inline loading.** When it temporarily replaces content (e.g., a button label), it occupies the exact same position and alignment as the replaced content to avoid layout shift.
- **Large loading.** Centered in the viewport with a semi-transparent overlay covering the page or component. **Small loading.** Beside the specific element whose action is running, no overlay.
- **Message card (trailing art).** Art container has a fixed width (default ~112 px, customizable); the card grows taller on small devices (more image crop) and shorter on large ones.

---

## Content rules

- **Notification title:** short and descriptive, no final period, never repeated in the body.
- **Notification body:** one or two short sentences explaining how to resolve the issue and the next steps.
- **Notification action label:** one or two words naming the action unambiguously.
- **Tag label:** concise and informative — convergent guidance is extreme brevity (system A: ideally ≤ 2 words; system B: < 20 characters). If a title is long, truncate with ellipsis and reveal the full text in a tooltip on hover/focus. A tag never wraps to more than one line; it grows with the label to the layout edge, then truncates.
- **Notification badge content:** number (count), capped string (`99+`), or filled icon only — no custom content, no outline icons. If count > 99, show `99+`.
- **Hint badge:** no label, no icon — the dot itself is the signal.
- **Empty state:** at minimum a heading and a paragraph; illustration and button optional. Typography scales with breakpoint (medium grids: small heading + medium paragraph; large grids: medium heading, large paragraph, medium button).
- **Inline loading label (optional, describes state):** active → gerund with ellipsis ("Saving…"); finished → past participle ("Saved"); error → state the failure clearly.
- **Message card:** headline and paragraph wrap to the next line by default; truncation is discouraged because users with enlarged text could be unable to read the message.
- **Transient feedback:** message length (1–3 lines) drives time on screen — keep it brief. Default to neutral gray for passive acknowledgement; do not recolor it. If semantic color is needed, use a banner instead.

---

## Behavior and interaction conventions

- **Transient feedback.** Auto-dismisses on a length-based timer (1 line ≈ 3 s, 2 lines ≈ 5 s, 3 lines ≈ 7 s; ~1000 ms ease-out animation). Dismiss methods: swipe (mobile), an internal button, or timeout. It persists across navigation until it expires or is dismissed. Supported states: loading, success, warning, failure. A **progress** instance stays until the action finishes loading and is immediately followed by a confirmation instance.
- **Toast.** May self-dismiss on the same length-based timer as transient feedback (1 line ≈ 3 s, 2 lines ≈ 5 s, 3 lines ≈ 7 s); non-modal; may include a timestamp.
- **Auto-dismiss is a time limit.** Closing on a timer is a time limit set by the content (WCAG 2.2.1 Timing Adjustable). It requires that the person can pause, extend, or recover the content (for example the timer pauses on hover and focus, or the message stays reachable from a persistent surface), or that the content is not essential.
- **Inline notification.** Does **not** auto-dismiss; remains until resolved or manually closed.
- **Actionable notification.** Takes keyboard/screen-reader focus on trigger (interrupting the user) — use only when interaction is necessary; maximum one action.
- **Callout.** Cannot be dismissed; loads with the page content.
- **Badge (both types).** Never interactive on its own; all interaction happens through the parent — do not attach tap handlers to the badge. Notification badge: hide when count is 0/null/undefined. Hint badge: hide when the state is unknown or loading. Every badge instance must declare a dismissal condition (time or user action) before launch, or it persists indefinitely.
- **Tag.** Interactive states: enabled, hover/pressed, active, disabled (unlike a badge, which has none). A dismissible tag must give the user an easy way to re-add it. An operational tag reveals overflow tags in a popover/modal/detail view on press. Each tag has exactly one function.
- **Inline loading state machine.** inactive (no indicator) → active (animated spinner) → finished (success check held ~1.5 s before the success callback) **or** error (must surface an inline notification or explicit error handling). All controls associated with the action are disabled while active.
- **Large loading.** The overlay blocks all interaction while active. **Small loading.** Related controls (e.g., buttons) are temporarily disabled.
- **Empty state.** May be preceded by a loading state; on completion the content / success / empty / error message fades in to replace the progress indicator (valid transitions: progress→empty, progress→failure, progress→success).
- **Message card.** The whole surface is a tap target that navigates to the destination; a separate dismiss button only removes the card.

---

## Anti-patterns

| Don't | Instead | Why (user outcome) |
|---|---|---|
| Stack multiple transient feedback instances on screen | Show one; queue the rest until the current is dismissed | Stacking saturates the screen and breaks feedback reading |
| Put secondary/high-emphasis buttons inside transient feedback | Use tertiary (text or icon) buttons only | A high-emphasis button over-pulls attention in an ephemeral element |
| Recolor transient feedback away from the default gray | Keep neutral gray; use a banner for semantic color | The passive ack should not compete for attention |
| Fire transient feedback as unprompted engagement messaging | Reserve it for action feedback; put engagement in a message card | An unsolicited transient message breaks the "feedback to my action" contract |
| Show a notification badge with count 0 / null / undefined | Hide the badge entirely when there are no items | A zero badge is noise without information |
| Use a badge standalone, with no parent | Anchor it to a tab, avatar, or list item | A lone badge lacks tap area and accessible context |
| Attach a tap handler directly to a badge | Put the interaction on the parent element | The badge is non-interactive by definition |
| Leave a badge visible indefinitely with no dismissal condition | Define a time- or action-based dismissal before launch | A permanent signal loses all signal value |
| Use a hint dot to convey a quantity (e.g., cart items) | Use a notification badge with a number when count matters | A dot cannot communicate magnitude |
| Fill a page with primary tags competing for attention | Use secondary/tertiary for groups; reserve primary for rare cases | If everything is highlighted, nothing is |
| Use long, verbose tag labels | Keep labels concise; truncate with ellipsis + tooltip if unavoidable | Tags are scannable keywords, not phrases |
| Let a tag wrap to two lines or stretch to fill the layout | Intrinsic (hug-content) width, horizontal stacking, truncate at the edge | A two-line tag stops reading as a label |
| Use a tag as a navigation link, or give it multiple functions | Use a link to navigate; keep one function per tag | Mixed functions make the click's effect ambiguous |
| Put a decorative icon on a small tag | Reserve decorative icons for medium/large sizes | Condensed space hurts glyph legibility |
| Invert complex illustration colors in dark mode on a message card | Apply an overlay over the card background and illustration | Color inversion distorts complex imagery |
| Mix top and trailing artwork in one carousel | Use the same artwork variant across all cards | Mixed variants produce uneven heights |
| Truncate a message-card headline or paragraph | Let the text wrap to the next line | Users with enlarged text must be able to read the whole message |
| Show several loading indicators at once / spinner for known-structure full pages | One indicator per context; skeleton for full-page or progressive loads | Multiple spinners fragment attention and suggest instability |
| Apply inline loading to several elements/actions at once | Limit to one action; use skeleton or section loading for broad loads | Multiple local spinners fragment attention |
| Leave associated controls enabled during inline loading | Disable them until the action finishes (success or error) | Prevents duplicate submissions and inconsistent state |
| Use notifications generously or repeat the title in the body | Use sparingly; short title (no period) + complementary body with next steps | Notifications are disruptive; excess causes message-blindness |
| Use an empty state for system messaging or action feedback | System banner for global events; transient feedback for transient acks | The empty state describes a container's absence, not events |

---

## Machine rules

Canonical YAML per the project standard (§6). Generalized to concepts, not prop names. Pattern-derived `error` rules ship downgraded to `warning` until the target DS confirms them (`observed` or owner sign-off).

```yaml
- id: CARD-FEEDBACK-001
  type: cardinality
  title: "One transient feedback visible at a time"
  selector: { component: transient-feedback, context: { scope: screen } }
  constraint: { op: max_count, value: 1 }
  exceptions: []
  rationale: "Stacked transient messages saturate the screen and break feedback reading."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  autofix: "queue extra instances; show next on dismissal"
  tags: [feedback, overload]

- id: COMP-FEEDBACK-002
  type: composition
  title: "Transient feedback action is tertiary only"
  selector: { component: transient-feedback, props: { slot: trailing-action } }
  constraint: { op: one_of, emphasis: [tertiary] }
  rationale: "A high-emphasis button over-pulls attention in an ephemeral element."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, hierarchy]

- id: CARD-FEEDBACK-003
  type: cardinality
  title: "At most one trailing action per transient feedback"
  selector: { component: transient-feedback }
  constraint: { op: max_count, element: trailing-action, value: 1 }
  rationale: "A single action preserves the lightweight character."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, cardinality]

- id: ACC-FEEDBACK-004
  type: accessibility
  title: "No critical content in auto-dismissing feedback"
  selector: { component: transient-feedback, context: { content: critical } }
  constraint: { op: forbids, content: critical }
  alternatives: [dialog]
  rationale: "Auto-dismiss denies users who need more time to read (sufficient-time guideline)."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [feedback, a11y]

- id: SUBST-FEEDBACK-005
  type: substitution
  title: "Transient feedback is triggered by user action only"
  selector: { component: transient-feedback, context: { trigger: system } }
  constraint: { op: forbids, usage: "system-initiated engagement or global messaging" }
  alternatives: [message-card, system-banner]
  rationale: "It is feedback to an action; other origins belong to other components."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [feedback, intent]

- id: THR-FEEDBACK-006
  type: threshold
  title: "Transient feedback timeout scales with message length"
  selector: { component: transient-feedback }
  constraint:
    op: within
    map: { 1-line: { value: 3000, unit: ms }, 2-line: { value: 5000, unit: ms }, 3-line: { value: 7000, unit: ms } }
    animation: { value: 1000, unit: ms, easing: ease-out-quintic }
  rationale: "Time on screen should be proportional to reading time."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, timing]

- id: PLACE-FEEDBACK-007
  type: placement
  title: "Transient feedback width and position by viewport"
  selector: { component: transient-feedback }
  constraint:
    op: position
    region: top-center
    breakpoints:
      - { max: 600, width: "100% - 8px per side", offset: under-status-bar }
      - { min: 601, min_width: 320, max_width: 540, offset: "16px below top nav" }
  rationale: "Consistent, legible placement of feedback."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, placement]

- id: PLAT-FEEDBACK-008
  type: platform-context
  title: "Alternate feedback positions are desktop-web only"
  selector: { component: transient-feedback, context: { position: [corner, bottom-center] } }
  constraint: { op: forbids, platform: [mobile] }
  rationale: "On mobile the position is fixed for predictability."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, platform]

- id: STATE-FEEDBACK-009
  type: state-behavior
  title: "Transient feedback stays default neutral"
  selector: { component: transient-feedback }
  constraint: { op: equals, background: neutral-default }
  alternatives: [banner]
  rationale: "Passive ack must not compete for attention; semantic color belongs to a banner."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, color]

- id: PAIR-FEEDBACK-010
  type: pairing
  title: "Progress feedback is followed by confirmation"
  selector: { component: transient-feedback, props: { state: progress } }
  constraint: { op: requires, companion: "confirmation feedback on completion" }
  rationale: "Closes the action feedback loop."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [feedback, lifecycle]

- id: PLACE-TOAST-011
  type: placement
  title: "Peripheral toast stacks from the top-right"
  selector: { component: transient-feedback, props: { variant: toast } }
  constraint: { op: position, region: top-right, stack: "new on top, old descends" }
  rationale: "Consistent peripheral position that does not interrupt the task."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [toast, placement]

- id: THR-TOAST-012
  type: threshold
  title: "Toast auto-dismiss timeout scales with message length"
  selector: { component: transient-feedback, props: { variant: toast, auto_dismiss: true } }
  constraint:
    op: within
    map: { 1-line: { value: 3000, unit: ms }, 2-line: { value: 5000, unit: ms }, 3-line: { value: 7000, unit: ms } }
  rationale: "A toast is transient feedback and follows the same length-based timer; 5000 ms is the two-line value, not a fixed one."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [toast, timing]

- id: ACC-FEEDBACK-060
  type: accessibility
  title: "Auto-dismiss needs a pause, extend, or recover path"
  selector: { component: transient-feedback, props: { auto_dismiss: true } }
  constraint: { op: requires, behavior: "the person can pause, extend, or recover the content (timer pauses on hover and focus, or the message stays reachable elsewhere); skipped only when the content is not essential" }
  rationale: "A timed close is a time limit set by the content; people who read or act slowly need a way to keep it."
  severity: warning
  evidence: needs_validation
  source_label: "WCAG 2.2 SC 2.2.1 Timing Adjustable (A); requires runtime/accessibility validation"
  tags: [feedback, a11y, timing]

- id: STATE-INLINENOTIF-013
  type: state-behavior
  title: "Inline notification does not auto-dismiss"
  selector: { component: inline-notification }
  constraint: { op: equals, auto_dismiss: false }
  rationale: "Action state inside a flow must stay until the user processes it."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [notification, dismissal]

- id: PLACE-INLINENOTIF-014
  type: placement
  title: "Inline notification at top of content area"
  selector: { component: inline-notification }
  constraint: { op: position, region: top-of-main-content, anchor: related-content }
  rationale: "Keeps the message in the task context."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [notification, placement]

- id: CARD-ACTIONNOTIF-015
  type: cardinality
  title: "Actionable notification has exactly one action"
  selector: { component: actionable-notification }
  constraint: { op: exact_count, element: action, value: 1 }
  rationale: "More than one action dilutes purpose and complicates focus for keyboard/SR users."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [notification, cardinality]

- id: ACC-ACTIONNOTIF-016
  type: accessibility
  title: "Actionable notification takes focus on trigger"
  selector: { component: actionable-notification, context: { event: trigger } }
  constraint: { op: focus, target: self, trap: false }
  rationale: "It requires interaction; without focus it would be inaccessible, so reserve it for essential cases."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [notification, a11y]

- id: STATE-CALLOUT-017
  type: state-behavior
  title: "Callout is not dismissible"
  selector: { component: callout }
  constraint: { op: equals, dismissible: false }
  rationale: "Pre-task information must not be hideable."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [callout, dismissal]

- id: STATE-CALLOUT-018
  type: state-behavior
  title: "Callout supports a status subset"
  selector: { component: callout }
  constraint: { op: one_of, status: [informational, warning] }
  rationale: "The callout precedes the task; success/error are results that belong to other variants."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [callout, status]

- id: STATE-NOTIF-019
  type: state-behavior
  title: "Notification status-to-color mapping is fixed"
  selector: { component: notification }
  constraint: { op: pairs, map: { informational: blue, success: green, warning: yellow, error: red } }
  rationale: "Consistent semantic color encoding across all variants."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [notification, color]

- id: CONT-NOTIF-020
  type: content
  title: "Notification title has no period and is not echoed in body"
  selector: { component: notification, props: { slot: title } }
  constraint: { op: matches, forbids_pattern: "\\.$", distinct_from: body }
  rationale: "Scannable title; the body adds information, it does not duplicate it."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [notification, content]

- id: CONT-NOTIF-021
  type: content
  title: "Notification body is one or two short sentences"
  selector: { component: notification, props: { slot: body } }
  constraint: { op: max_sentences, value: 2 }
  rationale: "Notifications are read at a glance."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [notification, content]

- id: CONT-ACTIONNOTIF-022
  type: content
  title: "Action label is one or two words"
  selector: { component: actionable-notification, props: { slot: action-label } }
  constraint: { op: max_words, value: 2 }
  rationale: "The action must be understood instantly."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [notification, content]

- id: STATE-NOTIFBADGE-023
  type: state-behavior
  title: "Hide notification badge when count is empty"
  selector: { component: notification-badge }
  constraint: { op: expr, value: "count == 0 || count == null || count == undefined => hidden" }
  rationale: "A zero badge is noise without information."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [badge, state]

- id: CONT-NOTIFBADGE-024
  type: content
  title: "Cap notification-badge count at 99+"
  selector: { component: notification-badge }
  constraint: { op: expr, value: "count > 99 => display '99+'" }
  rationale: "Keeps the container compact and legible."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [badge, content]

- id: CONT-NOTIFBADGE-025
  type: content
  title: "Notification-badge content whitelist"
  selector: { component: notification-badge, props: { slot: label } }
  constraint: { op: one_of, content: [number, "capped-string '99+'", filled-icon] }
  rationale: "Reduced space demands maximally legible glyphs; custom content and outline icons are forbidden."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [badge, content]

- id: COMP-BADGE-026
  type: composition
  title: "Badge requires a parent element"
  selector: { component: badge }
  constraint: { op: requires, parent: [tab, avatar, list-item] }
  rationale: "A lone badge lacks tap area and accessible context."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [badge, composition]

- id: STATE-BADGE-027
  type: state-behavior
  title: "Badge has no own interaction handler"
  selector: { component: badge }
  constraint: { op: forbids, element: tap-handler }
  rationale: "The badge is non-interactive by definition; interaction lives on the parent."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [badge, interaction]

- id: CONT-HINTBADGE-028
  type: content
  title: "Hint badge has no label or icon"
  selector: { component: hint-badge }
  constraint: { op: forbids, element: [label, icon] }
  rationale: "Its only signal is the presence of the dot."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [badge, content]

- id: STATE-HINTBADGE-029
  type: state-behavior
  title: "Hide hint badge when status is unknown or loading"
  selector: { component: hint-badge }
  constraint: { op: expr, value: "status in {unknown, loading} => hidden" }
  rationale: "An unknown state must not be signaled."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [badge, state]

- id: STATE-BADGE-030
  type: state-behavior
  title: "Badge declares a dismissal condition"
  selector: { component: badge }
  constraint: { op: requires, prop: "dismissal-condition (time or user action)" }
  rationale: "Without a condition the badge persists indefinitely and loses signal value."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [badge, lifecycle]

- id: CONT-TAG-031
  type: content
  title: "Tag label length limit"
  selector: { component: tag, props: { slot: label } }
  constraint: { op: max_words, value: 2, alt: { max_length: 20, unit: chars }, on_overflow: "ellipsis + tooltip on hover/focus" }
  rationale: "Tags are scannable keywords, not phrases."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [tag, content]

- id: CONT-TAG-032
  type: content
  title: "Tag never wraps to two lines"
  selector: { component: tag }
  constraint: { op: max_lines, value: 1 }
  rationale: "A two-line tag stops reading as a label; it truncates at the layout edge instead."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, content]

- id: PLACE-TAG-033
  type: placement
  title: "Tag uses intrinsic width"
  selector: { component: tag }
  constraint: { op: equals, width: hug-content }
  rationale: "The container must hug the keyword; no fixed or stretch width."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, placement]

- id: PLACE-TAG-034
  type: placement
  title: "Tag groups stack horizontally and wrap as a group"
  selector: { component: tag, context: { grouped: true } }
  constraint: { op: position, layout: horizontal-stack, wrap: group }
  rationale: "Preserves the integrity of each label."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, placement]

- id: CARD-TAG-035
  type: cardinality
  title: "Minimize primary-hierarchy tags per view"
  selector: { component: tag, props: { hierarchy: primary } }
  constraint: { op: max_count, value: "few", scope: view }
  rationale: "If everything is highlighted, nothing is."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, hierarchy]

- id: SUBST-TAG-036
  type: substitution
  title: "Tag does not navigate to another page"
  selector: { component: tag, context: { intent: navigation } }
  constraint: { op: forbids, usage: "navigating to a distinct page" }
  alternatives: [link]
  rationale: "Navigation breaks the component's interaction expectation."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, interaction]

- id: BEH-TAG-037
  type: state-behavior
  title: "Tag has exactly one function"
  selector: { component: tag }
  constraint: { op: one_of, function: [read-only, dismissible, selectable, operational] }
  rationale: "Combined functions make the click's effect ambiguous."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, interaction]

- id: PAIR-TAG-038
  type: pairing
  title: "Dismissible tag offers a re-add path"
  selector: { component: tag, props: { function: dismissible } }
  constraint: { op: requires, companion: "nearby input control to re-add" }
  rationale: "Reversible destructive actions require a way back."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, interaction]

- id: COMP-TAG-039
  type: composition
  title: "No decorative icon on small tags"
  selector: { component: tag, props: { size: small } }
  constraint: { op: forbids, element: decorative-icon }
  rationale: "Condensed space compromises glyph legibility."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [tag, composition]

- id: THR-LOADING-040
  type: threshold
  title: "Spinner only for waits over 3 seconds"
  selector: { component: loading-spinner }
  constraint: { op: within, min: 3000, unit: ms }
  exceptions:
    - "system-advanced process with an expected wait above ~5 s: progress bar or circle instead (THR-BAR-001)"
  rationale: "Below the threshold the indicator flickers and adds noise."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, timing]

- id: CARD-LOADING-041
  type: cardinality
  title: "One loading indicator per context"
  selector: { component: loading-spinner, context: { scope: context } }
  constraint: { op: max_count, value: 1 }
  exceptions: ["initial page load / refresh"]
  rationale: "Multiple simultaneous spinners fragment attention and suggest instability."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [loading, overload]

- id: PAIR-LOADING-042
  type: pairing
  title: "Full-screen spinner requires a blocking overlay"
  selector: { component: loading-spinner, props: { size: large }, context: { scope: full-screen } }
  constraint: { op: requires, companion: "semi-transparent blocking overlay" }
  rationale: "Prevents interaction with half-loaded content."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, overlay]

- id: STATE-LOADING-043
  type: state-behavior
  title: "Small spinner disables related controls"
  selector: { component: loading-spinner, props: { size: small } }
  constraint: { op: requires, state: "related controls disabled while active" }
  rationale: "Prevents duplicate actions during processing."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, state]

- id: STATE-INLINELOAD-044
  type: state-behavior
  title: "Inline loading disables associated controls while active"
  selector: { component: inline-loading, props: { state: active } }
  constraint: { op: requires, state: "associated controls disabled" }
  rationale: "Avoids resubmissions and inconsistent state."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [loading, state]

- id: THR-INLINELOAD-045
  type: threshold
  title: "Inline loading holds finished state ~1.5 s"
  selector: { component: inline-loading, props: { state: finished } }
  constraint: { op: within, value: 1500, unit: ms, before: success-callback }
  rationale: "Ensures the user perceives the confirmation."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, timing]

- id: PAIR-INLINELOAD-046
  type: pairing
  title: "Inline loading error surfaces a notification"
  selector: { component: inline-loading, props: { state: error } }
  constraint: { op: requires, companion: "inline notification or explicit error handling" }
  rationale: "A failure must not be silent."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, error]

- id: PLACE-INLINELOAD-047
  type: placement
  title: "Inline loading replaces content in place"
  selector: { component: inline-loading, context: { replaces: content } }
  constraint: { op: align, to: "replaced content position and alignment" }
  rationale: "Avoids layout shift and keeps the spatial reference."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, placement]

- id: COMP-INLINELOAD-048
  type: composition
  title: "Inline loading is not for full-page loads"
  selector: { component: inline-loading, context: { scope: full-page } }
  constraint: { op: forbids, usage: "full-page loading" }
  alternatives: [skeleton]
  rationale: "Its scope is a single discrete action."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [loading, composition]

- id: COMP-EMPTY-049
  type: composition
  title: "Empty state minimum composition"
  selector: { component: empty-state }
  constraint: { op: requires, element: [heading, paragraph] }
  rationale: "Without explanatory text the empty state does not orient the user."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [empty, composition]

- id: PLACE-EMPTY-050
  type: placement
  title: "Empty state is centered in its container"
  selector: { component: empty-state }
  constraint: { op: position, region: container-center, breakpoints: all }
  rationale: "Canonical position the user expects for empty-container messages."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [empty, placement]

- id: THR-EMPTY-051
  type: threshold
  title: "Empty state width by breakpoint"
  selector: { component: empty-state }
  constraint:
    op: within
    breakpoints:
      - { max: 600, width: "device - 36px per side" }
      - { range: [600, 1135], width: 472, unit: px }
      - { min: 1136, width: 536, unit: px }
    padding: { value: 36, unit: px }
  rationale: "Max widths preserve legible line lengths."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [empty, responsive]

- id: STATE-EMPTY-052
  type: state-behavior
  title: "Empty-state illustration color by case"
  selector: { component: empty-state, props: { slot: illustration } }
  constraint: { op: pairs, map: { first-run: neutral, success: green, warning: yellow, failure: red } }
  rationale: "Semantic encoding consistent with the rest of the family."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [empty, color]

- id: BEH-EMPTY-053
  type: state-behavior
  title: "Empty state fades in from a preceding loading state"
  selector: { component: empty-state, context: { preceded_by: loading } }
  constraint: { op: cycle, states: [progress, "empty|failure|success"], transition: fade-in }
  rationale: "Smooth transition between container states."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [empty, transition]

- id: COMP-MSGCARD-054
  type: composition
  title: "Uniform artwork variant in a carousel"
  selector: { component: message-card, context: { container: carousel } }
  constraint: { op: equals, artwork-variant: "same across all cards" }
  rationale: "Mixed variants produce uneven heights and a messy look."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [message-card, composition]

- id: STATE-MSGCARD-055
  type: state-behavior
  title: "Dark-mode message card uses an overlay, not color inversion"
  selector: { component: message-card, context: { theme: dark, illustration: complex } }
  constraint: { op: requires, treatment: overlay, forbids: color-inversion }
  rationale: "Color inversion distorts complex illustrations."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [message-card, theme]

- id: CONT-MSGCARD-056
  type: content
  title: "Message-card headline and paragraph do not truncate"
  selector: { component: message-card, props: { slot: [headline, paragraph] } }
  constraint: { op: equals, overflow: wrap }
  rationale: "Users with enlarged text could be unable to read a truncated message."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [message-card, content]

- id: BEH-MSGCARD-057
  type: state-behavior
  title: "Whole message-card surface navigates; dismiss only removes"
  selector: { component: message-card }
  constraint: { op: requires, target: "full-surface tap navigates; separate dismiss removes card" }
  rationale: "Maximizes the actionable area and separates dismiss from navigation."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [message-card, interaction]

- id: DIM-MSGCARD-058
  type: dimension
  title: "Message-card artwork default dimensions"
  selector: { component: message-card, props: { slot: artwork } }
  constraint: { op: within, trailing: { width: 112, unit: px }, top: { height: 132, unit: px }, image: aspect-fill }
  rationale: "System default values; customizable."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [message-card, dimension]

- id: CARD-NOTIF-059
  type: cardinality
  title: "Use notifications sparingly"
  selector: { component: notification, context: { scope: view } }
  constraint: { op: max_count, value: "minimal" }
  rationale: "Notifications are disruptive by design; excess causes fatigue and message-blindness."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B)"
  tags: [notification, overload]
```

---

## Designer validation points

These elements depend on **product intent**, not on the pattern, and must be confirmed by the design owner. Mark each `needs_validation` with a "design owner decision" note; never publish them as observed fact.

- **Trigger origin and intent classification.** Whether a given message is action feedback, system messaging, or engagement determines the component (transient feedback vs system banner vs message card). This is a product decision, not a layout fact.
- **What counts as "critical."** The prohibition on critical content in auto-dismissing feedback hinges on the product's definition of critical/emergency content.
- **Primary action and emphasis budget.** Which tag deserves primary hierarchy, and how many primaries a view tolerates, is an editorial/product call — the rule only caps it as "few".
- **Count vs presence semantics.** Whether a quantity is meaningful to the user (notification badge) or only novelty matters (hint badge) is product-defined.
- **Status-to-color and illustration-color mappings.** The fixed semantic palettes are convergent recommendations; confirm they match the target DS tokens before treating them as `observed`.
- **Timing values.** Auto-dismiss durations, the ~1.5 s finished hold, the 3 s and ~5 s loading-indicator wait bands, and animation curves are reference defaults; the target DS may define its own — verify, do not copy blindly.
- **Breakpoint measurements and artwork dimensions.** Concrete widths, paddings, and artwork sizes are system-specific defaults; reconfirm against the target DS grid.
- **Platform scope.** Whether toast/transient feedback applies on web, tablet, or mobile, and where alternate positions are allowed, follows the product's supported platforms.
- **Divergences between reference systems** (e.g., tag label limit expressed as ≤ 2 words vs < 20 characters; toast positioning conventions) are recorded as project decisions and resolved by the owner, not silently.
```
