# Usage playbook: content-display

This playbook governs the **content-display** archetype: the family of components that present, group, and let users scan or choose among bounded units of content. It is written against generic concepts (hierarchy, density, leading media, expansion depth) so it applies to any design system; real prop names will differ. All guidance is paraphrased and generalized from two anonymized public design systems, referred to below as **reference system A** and **reference system B** only where they diverge. Apply the evidence and severity conventions of the usage-layer standard: pattern-derived rules ship as `recommended`/`needs_validation`, never as silent observed fact.

---

## Scope

This archetype covers components whose primary job is to **render content for reading, scanning, grouping, or comparison** — as opposed to collecting input, navigating, or signaling status. Generic members:

| Generic component | Recognize it by |
|---|---|
| Tile | Square/rectangular button-like container shown in groups of 2+; stacks optional selection control + artwork + label; used to choose or trigger. |
| Card | Self-contained, vertically layered ("layer cake") unit about a single topic; supports rich media; lives standalone, in feeds, grids, carousels, stacks. |
| List item | Compact horizontal row (leading media + stacked text + trailing control), stacked vertically for fast scanning. |
| List (simple) | Bulleted or numbered set of related text items giving structure to prose content. |
| Avatar | Circular identifier of a person or business; photo, initials, or vector fallback; optional badge. |
| Divider | Static line separating content; cell-level (within lists) and module-level (between section clusters). |
| Draggable list | List whose items can be reordered or moved between sections by drag-and-drop. |
| Accordion | Header + collapsible single-level panel; progressive disclosure to compress pages. |
| Tree view | Multi-level parent-child navigation/disclosure; the depth answer when accordion is too shallow. |
| Data table | Tabular display supporting sort / filter / select. |
| Structured / contained list | Mid-complexity list with tabular layout or separators between flat lists and full tables. |
| Carousel | Horizontally paged set of tiles or cards with a continuation indicator. |
| Badge, chevron, read-more | Supporting affordances attached to the above (count/status overlay, drill-down marker, inline reveal). |

**How to tell a component belongs here (for an arbitrary DS):**
- **By role:** it outputs content for the user to read, scan, group, or pick among — not to submit a value, route the app, or report system state.
- **By name:** synonyms map onto canonical members — separator / horizontal rule / rule → divider; collapsible / show-hide / expander / disclosure panel → accordion; profile picture / user pic / monogram → avatar; cell / row → list item; teaser / panel → card; choice chip group / option grid → tile group.
- **By props/anatomy:** presence of *leading media + stacked labels + trailing slot* signals a list item; a *layered media/heading/body/action stack constrained to a single topic* signals a card; an *expand/collapse header with one nested content region* signals an accordion; a *grouped, selectable, art-bearing square* signals a tile.

Out of scope: input collection (forms, inputs), global navigation (menus, tabs, breadcrumbs), and transient feedback (toasts, alerts) — except where a content-display component hands off to them (e.g., a blocking error must leave the accordion and become an always-visible inline alert).

---

## Decision model

### When to use each member

- **Tile** — when the user must **choose among, act on, or navigate from comparable options** that benefit from artwork laid out in a grid. The chosen behavior (select vs act/navigate) dictates the styling.
- **Card** — when presenting **related information about a single topic**, or as a teaser into a deeper experience; the default choice for exploratory browsing of dynamic, media-rich content (feeds, grids, carousels, stacks).
- **List item** — when stacking information for **fast vertical scanning** with little space: search results, settings, navigation, and inset selection rows that behave like radios/checkboxes.
- **List (simple)** — when giving **structure and clarity to a simple set of related text items**; numbered when sequence/hierarchy matters, bulleted otherwise.
- **Avatar** — when **identifying or crediting a person or business**: profile anchors, action attribution, speaker identity in chats/calls/threads, user disambiguation in table rows.
- **Divider** — when creating **visual hierarchy between distinct content** or chunking long lists.
- **Draggable list** — when the user must **reorder items, build hierarchy, or move items between sections** by direct manipulation.
- **Accordion** — when **compressing non-critical, single-level content** the user reads selectively (FAQs, product info, progressive form disclosure), especially on mobile or in tight space.

### X-vs-Y comparisons (route to the right component)

**Card vs list item** — the most common confusion in this family.

| Criterion | Card | List item |
|---|---|---|
| Layout | Vertical layered stack | Horizontal row, stacked vertically |
| Space & density | More room, lower density | Compact, high density |
| Media | Rich/dynamic media first-class | Small leading media only |
| Use for | Exploring dynamic content in feeds/grids | Search results, settings, navigation |

**Tile vs card** — cardinality decides.

| Criterion | Tile | Card |
|---|---|---|
| Cardinality | Group of 2+ | Single unit |
| Purpose | Choose/act among comparable peers | Present one topic |

**Accordion vs tree view** — depth decides (convergent in both systems).

| Criterion | Accordion | Tree view |
|---|---|---|
| Category | Content container | Navigation |
| Depth | One level | Multi-level parent-child |
| Interaction | Expand/collapse panels | Navigate levels |
| Collapsed/open icon | Chevron-down / chevron-up | Chevron-right / chevron-down |

**Accordion vs read-more** — scope decides. Accordion groups *several* header-titled sections (FAQ, settings); read-more reveals optional extra text inside *one* block (a review, a product description).

**List vs data table** — operations decide. A simple list gives structure only; switch to a data table when the user must sort, filter, or select rows.

**List vs structured/contained list** — hierarchy decides. Stay with a flat bulleted/numbered list for plain related items; move to a structured/contained variant for basic hierarchy with tabular layout or separators.

**Accordion vs full page with headings** — read-likelihood decides. Use the accordion when content is non-critical and space is scarce; use a plain scrolling page when the user will probably read everything or open most panels.

### Textual decision tree

```
Is the unit content to display (not input / navigation / status)?
├─ No → leave this archetype.
└─ Yes
   ├─ Identifying a person or business? → avatar
   ├─ Just a separating line between content? → divider (never after the last item)
   ├─ Choosing/acting among 2+ comparable, art-bearing options?
   │     ├─ One destination/action per option, single topic each, only one option? → card (a lone tile is a card)
   │     └─ Two or more peers in a group → tile group
   │           ├─ pick exactly one → selection tile, radio behavior
   │           ├─ pick several → selection tile, checkbox/switch behavior
   │           └─ trigger/navigate → action tile
   ├─ Presenting one topic / teaser, media-rich, exploratory? → card
   ├─ Stacking scannable rows (results, settings, nav, inset selection)? → list item
   ├─ A simple set of related text items?
   │     ├─ needs sort/filter/select → data table
   │     ├─ needs basic hierarchy / tabular / separators → structured or contained list
   │     ├─ sequence/steps → ordered (numbered) list
   │     └─ equal, unordered → unordered (bulleted) list
   ├─ Reordering / moving items by drag? → draggable list
   └─ Compressing groupable content to save space?
         ├─ multi-level parent-child hierarchy → tree view
         ├─ optional extra text on a single block → read-more
         ├─ user will read most/all of it → plain page with headings
         └─ single-level, non-critical, selective reading → accordion
```

---

## Variant and size selection

Map these conceptual dimensions onto whatever the target DS calls them.

**Tile — behavior.** Selection tile when the user picks among options (styled distinctly from action). Action tile when it triggers an action or navigates to a new destination / deeper options.

**Tile — selection control.** Radio when single-choice (picking one clears the rest). Checkbox or switch when multi-choice (tiles independent; tapping a selected one clears it). No visible control only when microcopy disambiguates the model (singular phrasing = single; "up to N" = multiple).

**Tile — artwork size.** Choose by artwork prominence: medium / large / custom (above the large token). Default fit fills the aspect; center, scale-to-fill, and aspect-fit are also available.

**Tile — badge placement.** Overlaid (absolute) when the top content is an image or centered; inline (occupies layout space) when the top content is text-label based.

**Card — context.** Standalone when mixed with other components (more stylistic freedom); feed card when in a feed (style consistent across all feed cards).

**Card — media.** Full-bleed vs inset; small or medium. The media layer is the only layer whose position may move within the stack.

**Card — action layer.** One action only; alignment left, center, or full-width per layout.

**Card — pagination placement.** Outside the card when the whole card slides; inside the card when only inner content scrolls. Use exactly one continuation indicator (peeking edge *or* page dots), never both.

**Card — background.** Full-card artwork background used sparingly, and only when text over it passes contrast and works in dark mode.

**List item — leading artwork size.** Small / medium / large — but a single size for the entire list.

**List item — trailing layout.** Center controls, icons, and circular buttons in a fixed trailing column; flush pill buttons and tags to the right edge.

**List item — text overflow.** Multiline wrap or single-line truncation, chosen by required density.

**List — order.** Unordered (bullets) for equal items with no sequence; ordered (numbers) when sequence or hierarchy is clear (step-by-step).

**List — type size.** Productive (smaller body) for dense functional environments; expressive (larger body) for visual/editorial environments.

**Avatar — size.** Use only the system's standard size steps; never scale to intermediate values or deform the circle. The smallest step shows a single initial; from the next step up, two characters fit.

**Avatar — fallback.** Initials (1–2 letters) or a vector background, preferred whenever there is no photo and required at the large sizes (the icon fallback does not scale past mid sizes). Avoid the abstract "person" glyph — it reads as implicitly male and promotes androcentric bias.

**Avatar — badge position.** Top to notify of new items (notification badge, typical on account-entry avatars); bottom to indicate status or role (status badge, typical in conversation contexts).

**Divider — weight.** Cell divider (thin, 1px-class) between individual list cells; module divider for large clusters of related sections, spanning edge to edge of the viewport.

**Divider — orientation.** Horizontal by default; rotate to vertical to separate side navigation from main content or panel from panel.

**Accordion — expansion mode.** Single-active (opening one closes the previous) to force focus on one block; multi-active (independent panels) when the user may compare or keep several open. (Reference system B treats multi-active as the standard behavior.)

**Accordion — default state.** All collapsed (recommended; convergent in both systems). At most one key panel may open by default to highlight it; never start with all open.

**Accordion — layout.** Full-width (no corner radius) standard; inset (side padding, corner radius, outline; related inset panels grouped as one visual unit) when a side margin is wanted; flush (zero side padding, titles/chevrons aligned to the dividers, hover/focus adds padding) for tight spaces like side panels — flush is reference system B only.

**Accordion — expand icon side.** Trailing (right) by default in both systems — and *always* required in reference system A. Leading (left) is a divergence: reference system B allows it rarely for tree-like behavior, kept consistent across the page; reference system A forbids it — if a left chevron is wanted, the case calls for a tree view.

---

## Placement and layout

- **Tile (mobile):** lay out 2–3 per row with small inter-tile spacing; avoid more than 3 per row — labels truncate.
- **Tile (web):** works with any system grid; the common case is a compact layout with medium spacing.
- **Tile (horizontal scroll):** the peeking tile must sit at least a fixed minimum from the screen edge to signal more content.
- **Card (carousel):** pick one continuation indicator — peeking card edge *or* page dots — never both.
- **Card (pagination):** controls outside the card mean the whole card slides; inside the card only inner content scrolls.
- **Card (feed, narrow viewport):** card stretches to 100% width; the divider between cards is full-bleed.
- **Card (feed, wide viewport):** cards arrange in a grid and dividers are removed.
- **Card (standalone, narrow):** typically spans the full grid; in a wide viewport it may sit in a grid.
- **Card (anatomy):** layers stack vertically in tiers. The fixed tier order (eyebrow → heading → paragraph → price → trailing artwork → dismiss) is immutable; the custom tier (tags, list items, progress bar) may be reordered; only the media layer may change global position.
- **List item (trailing):** center controls, icons, and circular buttons in the trailing column; flush pill buttons and tags to the right edge.
- **Divider:** never after the last item of a list, section, or page — only *between* content.
- **Divider (cell):** start it at the leading edge of the text labels and run to the screen edge; never align it to the screen margins.
- **Divider (module):** span edge to edge of the viewport.
- **Accordion:** expand/collapse control at the trailing (right) end of the header (reference system A: always; reference system B: default, with a rare leading exception for tree-like behavior, kept consistent page-wide). Accordions may sit in main content or inside containers (side panel, tile); on a grid, titles and content align to columns while top/bottom edges hang into the gutter.
- **Avatar (badges):** placed on the leading or trailing edge facing the center of the screen per the avatar's screen position; top for notifications, bottom for status/role.
- **List:** always vertical; never lay individual list items out horizontally.

---

## Content rules

- **Tile (multi-select):** always state how many options the user may choose (e.g., "up to 4"), especially when no selection control is visible.
- **Tile (no control):** the control may be omitted only when copy disambiguates the mode — singular phrasing communicates single-select; "up to N" communicates multi-select.
- **Tile:** labels wrap to the next line by default but may be configured to truncate.
- **Card:** no mandatory minimum of layers, but it usually needs a heading and a paragraph.
- **Card (default truncation):** eyebrow 1 line, heading up to 4 lines, price 1 line, paragraph multiline.
- **Card:** must fit vertically within 80% of the viewport.
- **Card (artwork background):** use sparingly; ensure the text passes contrast and works in dark mode.
- **List item:** up to 3 central text labels (label, paragraph, supporting paragraph).
- **Avatar:** at most 2 initials (first letter of given and/or family name); never the full name inside the avatar. The smallest size drops to a single initial.
- **Avatar (colors):** alternate background colors across avatars following the shared diversity order (the same resolver the tag component uses) so users are distinguishable.
- **Accordion (title):** short, wrapped in a heading role (h1–h6) matching the page's information architecture.
- **Accordion (body):** may hold paragraphs and subheadings; the content area is usually a list but accepts any component (typography, inputs, charts, cards).
- **List:** overflow text wraps under the marker, with the marker top-aligned to the first line; avoid truncation.
- **Customization (tile/card):** background and text colors customizable only if they pass contrast; default typography and spacing customizable.

---

## Behavior and interaction conventions

- **Tile** can behave as link, button, checkbox, switch, or radio; the chosen behavior dictates appearance.
- **Tile (radio):** selecting one clears all others in the set.
- **Tile (multi):** tiles are independent; tapping a selected one clears it.
- **Card** usually leads to a single destination or offers a single action; tapping dismiss removes it from view.
- **Card** may exist standalone, in a feed, grid, carousel, or stack; context defines behavior.
- **List item** uses standard leading alignment; cell dividers between cells, section dividers between groups; never a divider on the last item.
- **List item (tap targets):** prefer the whole row tappable; with two targets, each rests on the cell height and is at least the minimum target size; with three, use the two-icon-button configuration; never create targets below the minimum.
- **List item (chevron):** the trailing chevron means navigation into a subset of options (drill-down) only — never a generic "tappable" lure or a flow-advance marker.
- **Avatar:** uploading a photo replaces the background color and fallback elements.
- **Avatar** may be actionable per context, behaving as link or button (open the profile, reveal more info).
- **Divider:** purely visual and static; no interaction.
- **Draggable list:** reorder by drag-and-drop within or across sections.
- **Accordion:** starts collapsed by default; chevron-down = collapsed, chevron-up = expanded (convergent in both systems).
- **Accordion:** each panel expands independently (multi-active), enabling several open at once; a single-active mode closes the previous panel on open.
- **Accordion (scroll):** the whole accordion scrolls vertically when it exceeds the viewport; an individual panel never has its own scroll and never scrolls horizontally.
- **Accordion (pointer):** clicking the chevron or anywhere in the header area toggles the panel.
- **Accordion (keyboard):** Tab / Shift+Tab move between headers; Enter or Space toggles the focused panel.
- **Accordion (inset):** related inset panels group as one unit with shared radius and outline.

---

## Anti-patterns

| Don't | Instead | Why (user outcome) |
|---|---|---|
| Use a single isolated tile. | Use a card; tiles always come in groups of 2+. | A lone bounded block is semantically a card; tiles exist to compare peers. |
| Leave a multi-select tile group without a stated limit. | Add an explicit limit ("up to 4") or show selection controls. | Without control or copy the user cannot tell the selection model. |
| Place more than 3 tiles per row on mobile. | Use 2–3 per row with small spacing. | More than 3 truncates labels. |
| Peek the next tile too close to the screen edge in a carousel. | Keep a peek of at least the minimum from the edge. | A too-small peek fails to signal more content. |
| Combine a peeking edge and page dots in one carousel. | Choose a single indicator: peek *or* page controls. | Two redundant "more content" cues create noise. |
| Pack many tap targets to different destinations into one card. | Keep the card to a single destination or action. | A card must stay simple and predictable. |
| Mix artwork sizes within one list. | Use one artwork size for the whole list. | Mixed sizes misalign text and dividers, breaking the scan line. |
| Put gray icon backgrounds on a row that is itself the tap target. | Use icons without a background. | A gray background is button language and falsely implies two targets where there is one. |
| Use a chevron as a "tappable" cue or to advance a flow. | Reserve the chevron for drill-down into a subset/menu. | The chevron has reserved drill-down semantics. |
| Create tap targets below the minimum size. | Make the whole row tappable, or size each target to the minimum off the cell height. | Sub-minimum targets fail touch ergonomics. |
| Place a divider after the last cell or module on the page. | Omit the final divider — dividers go only between content. | A trailing divider separates content from nothing and muddies the close. |
| Align cell dividers to the screen margins. | Start them at the text labels' leading edge, run to the screen edge. | This reinforces the text scan line. |
| Use the same background color for all avatars. | Alternate colors following the shared diversity order. | Identical colors make users indistinguishable. |
| Write the full name inside the avatar. | Use at most 2 initials. | The avatar is a compact identifier, not a text field. |
| Scale the avatar to arbitrary sizes or deform the circle. | Use only the standard size steps and the circular shape. | Standardized sizes and shape keep identity legible. |
| Use the abstract "person" glyph as fallback. | Prefer initials or a vector background. | The abstract glyph reads as implicitly male, promoting bias. |
| Hide blocking errors or essential info inside an accordion panel. | Keep critical content always visible outside the accordion. | Hiding the critical blocks progress and degrades usability. |
| Open all panels by default. | Default all closed (at most one key panel open). | All-open creates cognitive overload and long pages. |
| Use +/− or a right-chevron for the expansion state. | Chevron-down (collapsed) and chevron-up (expanded). | Right-chevron is reserved for navigation/drill-down. |
| Place the expand control on the left of the header (reference system A stance). | Place it trailing (right); if left is truly needed the case likely wants a tree view. | Left chevron evokes tree-view navigation, not a collapsible container. |
| Allow horizontal or per-panel internal scroll. | Scroll the whole accordion vertically when it overflows. | Nested or horizontal scroll degrades usability and accessibility. |
| Lay out list items horizontally or truncate overflow text. | Keep vertical layout; wrap text under the marker, marker aligned to the first line. | Horizontal lists and truncation hide readable content. |

---

## Machine rules

Canonical YAML per the usage-layer standard. Selectors target **conceptual** components/slots so they map onto any DS. Pattern-derived `error` rules should be downgraded to `warning` until the target DS confirms them by observation or owner sign-off.

```yaml
- id: CARD-TILE-001
  type: cardinality
  title: "Tile group has at least two members"
  selector: { component: tile, context: { scope: group } }
  constraint: { op: min_count, value: 2 }
  alternatives: [card]
  rationale: "Tiles exist to compare options alongside other tiles; a single tile is a card."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference system A)"
  autofix: "replace a lone tile with a card"
  tags: [content-display, tile, cardinality]

- id: THR-TILE-001
  type: threshold
  title: "Carousel peek minimum"
  selector: { component: tile, context: { scope: carousel, platform: [web, mobile] } }
  constraint: { op: position, region: peeking-edge, offset: { min: 24, unit: dp } }
  rationale: "A visible peek signals that more scrollable content exists."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, tile, carousel]

- id: PLC-TILE-001
  type: placement
  title: "Mobile tile grid columns"
  selector: { component: tile, context: { scope: grid, breakpoint: { max: 599 } } }
  constraint: { op: max_count, value: 3, of: columns }
  rationale: "More than three tiles per row truncates labels."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, tile, placement]

- id: CONT-TILE-001
  type: content
  title: "Multi-select tile discloses its limit"
  selector: { component: tile, context: { scope: group, mode: multi-select, selection_control: absent } }
  constraint: { op: requires, element: selection-limit-text }
  rationale: "Without a control or copy the user cannot infer the selection model."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, tile, content]

- id: BEH-TILE-001
  type: state-behavior
  title: "Radio tiles allow one selection"
  selector: { component: tile, context: { scope: group, behavior: radio } }
  constraint: { op: max_count, value: 1, of: selected }
  rationale: "Single-select semantics: selecting one clears the rest."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, tile, selection]

- id: PAIR-CARD-001
  type: pairing
  title: "One carousel continuation indicator"
  selector: { component: carousel, props: { content: [card, tile] } }
  constraint: { op: forbids, companion: [peek, page-controls], when: both_present }
  rationale: "Two redundant 'more content' cues create noise; expose exactly one."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, carousel, pairing]

- id: CARD-CARD-001
  type: cardinality
  title: "One destination per card"
  selector: { component: card }
  constraint: { op: max_count, value: 1, of: distinct-destinations }
  rationale: "A card stays simple and predictable with a single destination or action."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, interaction]

- id: CARD-CARD-002
  type: cardinality
  title: "Card action layer holds one action"
  selector: { component: card, props: { slot: action } }
  constraint: { op: max_count, value: 1 }
  rationale: "A card proposes one action; alignment may be left, center, or full-width."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, cardinality]

- id: THR-CARD-001
  type: threshold
  title: "Card height ceiling"
  selector: { component: card }
  constraint: { op: expr, value: "height <= 0.8 * viewport_height" }
  rationale: "The card must read as a complete unit without dominating the screen."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, dimension]

- id: COMP-CARD-001
  type: composition
  title: "Card fixed-tier order is immutable"
  selector: { component: card }
  constraint: { op: order, sequence: [eyebrow, heading, paragraph, price, trailing-artwork, dismiss] }
  rationale: "Locked tier order preserves a consistent reading hierarchy across cards; only the media layer may move globally and only the custom tier reorders."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, composition]

- id: CONT-CARD-001
  type: content
  title: "Card default truncation"
  selector: { component: card }
  constraint: { op: max_lines, value: { eyebrow: 1, heading: 4, price: 1 } }
  rationale: "Component truncation defaults; paragraph remains multiline."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, content]

- id: PLC-CARD-001
  type: placement
  title: "Feed card responsive breakpoint"
  selector: { component: card, context: { scope: feed } }
  constraint: { op: switch_to, layout: full-width-with-full-bleed-divider, when: { viewport_width: "<600" }, else: grid-no-dividers }
  rationale: "Defined responsive behavior of the feed."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, card, placement, responsive]

- id: ACC-CARD-001
  type: accessibility
  title: "Full-card background artwork contrast"
  selector: { component: card, props: { background: artwork } }
  constraint: { op: requires, pattern: text-contrast-pass, in: [light, dark] }
  rationale: "Text over imagery is prone to legibility failure; validate in dark mode too."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [content-display, card, a11y]

- id: CARD-LISTITEM-001
  type: cardinality
  title: "List item central labels capped at three"
  selector: { component: list-item, props: { slot: central-text } }
  constraint: { op: max_count, value: 3 }
  rationale: "Component anatomy limit: label, paragraph, supporting paragraph."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list-item, cardinality]

- id: COMP-LISTITEM-001
  type: composition
  title: "Uniform leading artwork size in a list"
  selector: { component: list-item, props: { slot: leading-artwork } }
  constraint: { op: equals, across: list, of: artwork-size }
  rationale: "Mixed sizes misalign text and dividers, breaking the scan line."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list-item, composition]

- id: ACC-LISTITEM-001
  type: accessibility
  title: "Minimum tap target in a row"
  selector: { component: list-item, props: { slot: tap-target } }
  constraint: { op: expr, value: "size >= min_target; if targets == 1 then whole_row_tappable; if targets == 3 then two-icon-button-config" }
  rationale: "Sub-minimum targets fail touch ergonomics. min_target is at least 24x24 CSS px (WCAG 2.2 SC 2.5.8, AA); the target DS may set a larger touch minimum (see A11Y-TGT-001 and A11Y-TGT-002)."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [content-display, list-item, a11y]

- id: SUBST-LISTITEM-001
  type: substitution
  title: "Chevron means drill-down only"
  selector: { component: list-item, props: { trailing: chevron } }
  constraint: { op: requires, usage: "navigates to a subset/menu of options", forbids: ["generic tappable affordance", "flow advance"] }
  rationale: "The chevron carries reserved drill-down semantics."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list-item, interaction]

- id: COMP-LISTITEM-002
  type: composition
  title: "No gray icon background on a full-row target"
  selector: { component: list-item, context: { row_is_tap_target: true } }
  constraint: { op: forbids, element: leading-icon-gray-background }
  rationale: "A gray background is button language and falsely implies two targets."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list-item, composition]

- id: PLC-DIVIDER-001
  type: placement
  title: "No divider after the last item"
  selector: { component: divider }
  constraint: { op: expr, value: "divider_count <= item_count - 1" }
  rationale: "Dividers separate content from content, never content from nothing."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, divider, placement]

- id: PLC-DIVIDER-002
  type: placement
  title: "Cell divider leading-edge alignment"
  selector: { component: divider, variant: cell }
  constraint: { op: position, start: text-label-leading-edge, end: screen-edge }
  rationale: "Reinforces the text scan line; never align to screen margins."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, divider, placement]

- id: PLC-DIVIDER-003
  type: placement
  title: "Module divider is full-bleed"
  selector: { component: divider, variant: module }
  constraint: { op: position, span: viewport-edge-to-edge }
  rationale: "Distinguishes module separation from cell separation."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, divider, placement]

- id: CONT-AVATAR-001
  type: content
  title: "Avatar initials capped at two"
  selector: { component: avatar }
  constraint: { op: max_length, value: 2, of: initials }
  rationale: "The avatar is a compact identifier, not a text field; never a full name."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, content]

- id: THR-AVATAR-001
  type: threshold
  title: "Standard avatar sizes only"
  selector: { component: avatar }
  constraint: { op: one_of, value: standard-size-steps, shape: circle }
  rationale: "Standardized sizes and shape keep identity legible; no intermediate scaling or deformation."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, dimension]

- id: THR-AVATAR-002
  type: threshold
  title: "Icon fallback only at small/mid sizes"
  selector: { component: avatar, props: { fallback: icon } }
  constraint: { op: expr, value: "size <= mid_size; size >= large_size requires fallback in [initials, vector]" }
  rationale: "The icon does not scale well at large sizes."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, fallback]

- id: CONT-AVATAR-002
  type: content
  title: "Smallest avatar shows one initial"
  selector: { component: avatar, props: { size: smallest } }
  constraint: { op: exact_count, value: 1, of: initials }
  rationale: "Type fit at reduced space; larger sizes allow two characters."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, content]

- id: CARD-AVATAR-001
  type: cardinality
  title: "At most two badges per avatar"
  selector: { component: avatar, props: { slot: badge } }
  constraint: { op: max_count, value: 2 }
  rationale: "More badges saturate a small element."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, cardinality]

- id: PLC-AVATAR-001
  type: placement
  title: "Avatar badge position encodes meaning"
  selector: { component: avatar, props: { slot: badge } }
  constraint: { op: pairs, map: { notification: top, status-or-role: bottom }, orient: facing-screen-center }
  rationale: "Position encodes the badge's meaning."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, placement]

- id: COMP-AVATAR-001
  type: composition
  title: "Adjacent fallback avatars differ in color"
  selector: { component: avatar, props: { fallback: [initials, vector] }, context: { scope: collection } }
  constraint: { op: forbids, pattern: same-background-color-adjacent, order: shared-diversity-resolver }
  rationale: "Identical colors make users indistinguishable."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, avatar, composition]

- id: PLC-ACCORDION-001
  type: placement
  title: "Expansion icon trailing"
  selector: { component: accordion, props: { slot: expansion-icon } }
  constraint: { op: position, region: header-trailing-end }
  exceptions:
    - "reference system B: rare leading position for tree-like behavior, consistent across the page"
  rationale: "A leading chevron evokes tree-view navigation, not a collapsible container."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, divergent: A always, B default)"
  tags: [content-display, accordion, placement]

- id: BEH-ACCORDION-001
  type: state-behavior
  title: "Chevron up/down encodes state"
  selector: { component: accordion, props: { slot: expansion-icon } }
  constraint: { op: pairs, map: { collapsed: chevron-down, expanded: chevron-up }, forbids: [chevron-right, plus-minus] }
  rationale: "Right-chevron is reserved for navigation/drill-down; convergent in both systems."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, accordion, state]

- id: BEH-ACCORDION-002
  type: state-behavior
  title: "Default collapsed"
  selector: { component: accordion, context: { event: initial } }
  constraint: { op: expr, value: "open_panels == 0 or open_panels == 1" }
  rationale: "All-open creates cognitive overload and defeats the component's purpose."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, accordion, state]

- id: COMP-ACCORDION-001
  type: composition
  title: "No critical content hidden in panels"
  selector: { component: accordion, props: { slot: panel } }
  constraint: { op: forbids, content: [blocking-error, essential-to-progress] }
  alternatives: [inline-alert, exposed-content]
  rationale: "Critical content must remain always visible."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, accordion, composition]

- id: SUBST-ACCORDION-001
  type: substitution
  title: "Accordion depth is one level"
  selector: { component: accordion }
  constraint: { op: forbids, usage: "nested accordion or multi-level hierarchy" }
  alternatives: [tree-view]
  rationale: "The accordion presents single-level content; multi-level hierarchy is the tree view's domain. Convergent in both systems."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (reference systems A+B, convergent)"
  tags: [content-display, accordion, substitution]

- id: BEH-ACCORDION-003
  type: state-behavior
  title: "No internal or horizontal panel scroll"
  selector: { component: accordion, props: { slot: panel } }
  constraint: { op: forbids, behavior: [internal-scroll, horizontal-scroll] }
  rationale: "Nested or horizontal scroll degrades usability and accessibility; the whole accordion scrolls vertically instead."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, accordion, interaction]

- id: BEH-ACCORDION-004
  type: state-behavior
  title: "Whole header toggles the panel"
  selector: { component: accordion, props: { slot: header } }
  constraint: { op: requires, usage: "click/tap anywhere in the header toggles the panel" }
  rationale: "A large, predictable target."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, accordion, interaction]

- id: ACC-ACCORDION-001
  type: accessibility
  title: "Keyboard operability"
  selector: { component: accordion }
  constraint: { op: focus, keys: { tab: move-between-headers, "enter|space": toggle-focused-panel } }
  rationale: "Keyboard operability is required."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [content-display, accordion, a11y]

- id: ACC-ACCORDION-002
  type: accessibility
  title: "Panel title carries a heading role"
  selector: { component: accordion, props: { slot: title } }
  constraint: { op: requires, element: heading-role, range: [h1, h6] }
  rationale: "Semantic structure for screen readers, matched to page hierarchy."
  severity: warning
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [content-display, accordion, a11y]

- id: PLC-LIST-001
  type: placement
  title: "Lists are vertical"
  selector: { component: list }
  constraint: { op: equals, value: vertical, of: orientation }
  rationale: "A list is by definition a vertical, scannable grouping."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list, placement]

- id: CONT-LIST-001
  type: content
  title: "Wrap, don't truncate, list overflow"
  selector: { component: list }
  constraint: { op: requires, pattern: wrap-under-marker, marker_align: first-line, forbids: [truncate] }
  rationale: "Truncation hides readable content in list text."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list, content]

- id: CONT-LIST-002
  type: content
  title: "Numbered only when sequence exists"
  selector: { component: list }
  constraint: { op: expr, value: "ordered iff sequence_or_hierarchy_present; else unordered" }
  rationale: "The marker encodes whether order matters."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list, content]

- id: SUBST-LIST-001
  type: substitution
  title: "Switch to data table for sort/filter/select"
  selector: { component: list, context: { intent: [sort, filter, select] } }
  constraint: { op: switch_to, component: data-table, when: { operations_required: true } }
  alternatives: [data-table]
  rationale: "Those operations need a table's machinery; a simple list gives structure only."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"
  tags: [content-display, list, substitution]
```

---

## Designer validation points

These parts are product intent, not deterministic rules. Mark them `needs_validation` with a "design owner decision" note and confirm with the design owner before publishing:

- **Component choice on the fuzzy boundary.** Card vs list item (is exploration or scanning the real goal?), accordion vs plain page (will the user read most of it?), accordion vs tree view (is the hierarchy truly one level?), list vs data table / structured list (which operations does the data really need?). The thresholds are conceptual; only the product owner knows the user's actual intent.
- **Selection model.** Whether a tile group is single- or multi-select, and the multi-select limit ("up to N"), depend on the product flow, not the component.
- **Which card destination/action is "the one."** A card is constrained to a single destination; *which* one is product intent.
- **Accordion expansion mode and default open panel.** Single- vs multi-active, and whether one key panel opens by default, depend on whether users compare blocks or focus on one — a product decision.
- **What counts as "critical" content** that must stay outside a collapsed panel (blocking errors, info essential to progress) is a product judgment with accessibility weight.
- **Platform/breakpoint scope.** Mobile tile-grid limits, feed responsive switch, and flush-accordion use in side panels assume the product ships on those targets; confirm the platform matrix.
- **Divergences to resolve as project decisions, never silently:** accordion expand-icon side (reference system A trailing-only vs reference system B's rare leading exception for tree-like behavior) and accordion default expansion mode (single- vs multi-active as the standard). Serialize both options as a project token and record the choice.
- **All accessibility-bearing behavior** (keyboard operability, heading roles, tap-target sizing, contrast over artwork backgrounds) is `needs_validation` until verified at runtime against the target DS.
```
