# Usage playbook: navigation

Playbook for the **navigation** archetype. Synthesizes converging and diverging guidance from two anonymized public design systems (**reference system A** and **reference system B**). All rules are paraphrased patterns, not source quotes. Apply them against component *concepts* (hierarchy depth, page count, content peer-level, leading/trailing icon, sizes, emphasis), never against the literal prop names of any specific design system — those will vary.

Evidence convention (per the usage-layer standard): rules converging in both systems are publishable as `recommended — pattern-derived (A+B)`; rules from a single system are `recommended — pattern-derived (single system)` and flagged for editorial review; product-intent rules are `needs_validation — design owner decision`; divergences are surfaced as a project decision, never silently resolved.

---

## Scope

This archetype covers components whose job is to **let the user move through, locate themselves in, or page across content** — without performing a transactional action and without changing data. Generic members:

- **breadcrumb** — secondary trail showing position in a content hierarchy.
- **page-indicator** (dots) — sequential position across a short, ordered set of cards/screens.
- **pagination** — chunked navigation across large datasets or result sets.
- **side-navigation** — persistent vertical column of links to sections/categories.
- **top-navigation** — persistent primary horizontal navigation.
- **tabs** — switch between peer content groups in the same context.
- **content-switcher** — toggle between filtered views of the *same* content (near-neighbor, often confused with tabs).
- **tree-view** — expand/collapse nested hierarchical data.
- **link** — inline navigation to a destination.
- **load-more-button** / **infinite-scroll** — incremental content loading alternatives to pagination.
- **progress-indicator** — sequential step progress (near-neighbor; absorbs misused tabs/breadcrumb/pagination).
- **overflow-menu** — condenses navigation items that do not fit.
- **select** — used internally as the page/rows control inside pagination.

### How to recognize a navigation component in an arbitrary DS

A component belongs to this family if **any** of these hold:

- **By role:** it changes *which content/page/view is shown* or *communicates where the user is*, but does not submit, mutate, or destroy data. (Contrast: an action component executes; a link/nav component routes.)
- **By label semantics:** its labels are **destinations or positions** (section names, page numbers, "1–10 of 100"), not verb+noun commands. Verb labels ("Save", "Delete") signal an action component, not navigation.
- **By props/anatomy:** look for a *selected/active* item exactly one at a time, an ordered list of peer items, separators between items, page/dot/step counters, prev/next chevrons, or expand/collapse affordances on nested items.
- **By name (synonyms across systems):** crumbs/trail; dots/scrollbar-dots/carousel indicator; pager/page-nav; sidebar/rail/side-nav; segmented tabs/tabbed nav; stepper (→ usually progress, not navigation); tree/file-tree/nested list.

If a candidate both filters the *same* content and toggles views, it is a **content-switcher**, not tabs. If it encodes ordered *steps with required progress*, it is a **progress-indicator**, not tabs/breadcrumb/pagination.

---

## Decision model

### When to use each member

- **breadcrumb** — use when content lives in a hierarchy **deeper than 2 levels** and users need to climb back up, especially when they land deep from external search. Canonical contexts: ecommerce (back to cart/product), search results (back to a category), content-management tools (back to the edited section). Always secondary navigation.
- **page-indicator** — use to show movement across a **short, ordered, sequential** set of cards/banners/screens (carousels, onboarding). One dot per item; the active dot is highlighted.
- **pagination** — use when there is **too much data/results for one page**, when loading everything at once would be slow, or to let the user control how much they see (items per page). Common in data tables, search results, directories, and text-heavy content.
- **side-navigation** — use to organize content into categories/subsections and give fast access to sections of a product (product categories, app sections, frequently used functions).
- **top-navigation** — use as the **primary** navigation for a product; pairs with breadcrumb/side-nav as orientation layers.
- **tabs** — use to group **peer content** (same hierarchy level, related but distinct) under one organizing principle and switch views without leaving the page.
- **tree-view** — use to display **complex nested hierarchical data** (file systems, multi-level categories/menus).
- **load-more-button / infinite-scroll** — use for visual content **discovery** where continuous reveal matters, mainly on mobile/tablet.

### When NOT to use (each ends in the alternative)

- breadcrumb in **1–2 level** hierarchies or single-level products → rely on top/side navigation instead.
- breadcrumb **as primary** navigation → keep top/side navigation as primary; breadcrumb is secondary only.
- breadcrumb for **multi-step flows** (wizards, sequential forms) → use progress-indicator instead.
- page-indicator with **10+ pages** → use pagination (or another non-sequential layout) instead.
- page-indicator alongside **peeking cards** → omit the dots; the peek already signals scrollability.
- pagination for a **linear flow** (form progression) → use progress-indicator/progress-bar or advance buttons instead.
- pagination when content **fits on one page** → show everything, unpaginated.
- pagination for **visual discovery on mobile** → use infinite-scroll or load-more instead.
- tabs to **filter the same content** by different criteria → use content-switcher instead.
- tabs to show **progress/steps** → use progress-indicator instead.
- tree-view for **flat / single-level** data → use an accordion or a simple list instead.

### X-vs-Y comparison tables

Place these inside Usage, before any variant table. Rows are objective, checkable criteria.

**pagination vs page-indicator**

| Criterion | pagination | page-indicator |
|---|---|---|
| Volume | Many pages (10+) or non-sequential jumps | Short ordered set (≤ 5 ideal) |
| Navigation | Direct jump to any page | Sequential only (tap a dot / swipe) |
| Context | Tables, search, directories | Carousels, onboarding screens |

**pagination vs infinite-scroll vs load-more** (content-loading decision)

| Dimension | pagination | infinite-scroll | load-more |
|---|---|---|---|
| Behavior | Discrete pages, exact position | Content loads while scrolling | Optional load at page end |
| Use case | Exact position, search, text-heavy | Visual discovery/exploration | Visual discovery, user-controlled load |
| Platform | More common on web | More common on mobile/tablet | More common on mobile/tablet |

**tabs vs content-switcher**

| Criterion | tabs | content-switcher |
|---|---|---|
| Content nature | Distinct but related groups | Filtered views of the *same* content |

**tabs vs progress-indicator**

| Criterion | tabs | progress-indicator |
|---|---|---|
| Order | No required order; free visiting | Sequential steps |
| Purpose | Switch peer categories | Show advancement through a process |

**breadcrumb vs progress-indicator**

| Criterion | breadcrumb | progress-indicator |
|---|---|---|
| Model | Location in a hierarchy; climb up | Advancement in a linear multi-step flow |

**tree-view vs side-navigation**

| Criterion | tree-view | side-navigation |
|---|---|---|
| Depth | Complex nested hierarchies with expand/collapse | Flat-to-categorical access in a persistent column |

### Textual decision tree — "Which navigation component?"

1. Is the user **moving through steps of a process** where order/advancement matters? → **progress-indicator** (not tabs, breadcrumb, or pagination).
2. Is the goal to **show where the user is** in a content hierarchy and let them climb up?
   - Hierarchy depth ≤ 2 → omit; rely on primary navigation.
   - Depth ≥ 3 → **breadcrumb** (secondary; primary nav must also exist).
3. Is the goal **persistent access to sections/categories** of the product?
   - Flat/categorical list → **side-navigation** (or top-navigation as primary).
   - Complex nested data needing expand/collapse → **tree-view**.
4. Is the goal to **switch between views in the same context**?
   - Distinct but peer content groups → **tabs**.
   - Same content, different filter → **content-switcher**.
5. Is the goal to **traverse a large set of items/results**?
   - Need exact position / direct jump / web / text-heavy → **pagination** (numbered if ≤ 9 pages, overflow/select if 10+).
   - Visual discovery, mobile/tablet, continuous reveal → **infinite-scroll** or **load-more**.
6. Is it a **short ordered set of cards/screens** with sequential movement?
   - ≤ 5 (max ~5) items, no peeking → **page-indicator**.
   - 10+ items → **pagination**.

---

## Variant and size selection

Map these *concepts* onto whatever variant/size/emphasis props the target DS exposes.

### pagination — variant by page count and host

| Concept | Use when |
|---|---|
| Numbered (page-number buttons + prev/next chevrons) | **≤ 9 pages**; typical in search results; direct jump to any visible page |
| Overflow / select (current-page select + total + prev/next + optional rows-per-page) | **10+ pages**; typical in data tables; pick exact page and row count |
| Table-coupled compact (items-per-page + "1–10 of 100" range + page select + prev/next) | Pagination flush to the bottom of a data table |
| Page-nav (numbered buttons + overflow ellipsis + prev/next) | Paging a whole page or in-page content sections, not tables |

**pagination size:** three sizes (large / medium / small); pick by the density of the host context.

### breadcrumb — size and type

| Dimension | Option | Use when |
|---|---|---|
| Size | small | Inside page headers or condensed spaces |
| Size | medium (default) | Top of page when no page header exists |
| Type | location-based | Reflect the **static site hierarchy** and the user's fixed position in it |
| Type | path-based | Reflect the **actual steps** the user took; always generated dynamically per session |

### tabs — emphasis, orientation, width, modifier

| Dimension | Option | Use when |
|---|---|---|
| Emphasis | line | Discreet, standalone; often embedded inside other components |
| Emphasis | contained | Stronger emphasis for sub-page content areas; the only variant that supports a secondary label |
| Orientation | vertical | Left-aligned tabs to scan content top-to-bottom |
| Width | fixed-width (container ÷ tab count) | All tabs fit without scrolling; **≤ 4 tabs on mobile**, no clipped labels |
| Width | intrinsic-width (label + padding) | Tabs may overflow and scroll horizontally; preferred at wide breakpoints, first tab aligned to content |
| Width | grid-aware equal width | Contained tabs spanning a set of grid columns, all equal width |
| Modifier | dismissible (close button + add "+") | User must open/close tabs dynamically (e.g. open documents) |

### page-indicator — placement relative to scroll

| Option | Use when |
|---|---|
| Dots inside the card | Content scrolls within the card; the card itself does not move |
| Dots outside the card | The whole card container scrolls; preferred when the element is full-screen-width, for visibility |

---

## Placement and layout

- **pagination:** always at the **bottom** of the paginated content, never above. When paired with a data table, attach it **flush** to the table's bottom edge (zero vertical gap) so the two read as one unit. Narrow breakpoint → full screen width; wide breakpoint → full container width.
- **page-indicator:** at the **bottom** of the element/carousel, never the top. If the element is full-screen-width, place the dots **outside** the element for visibility.
- **breadcrumb:** top-left region, **below** the global header/navigation and **above** the page title (H1). small variant lives inside page headers; medium variant lives at the top of the page when there is no page header.
- **tabs (mobile):** top of the page, above the related content, full width; the bottom border separates navigation from content. May pin to the header (content scrolls beneath) or scroll with the page.
- **tabs (desktop/tablet):** prefer intrinsic width; the set spans the container but the first tab aligns to the content and the bottom line extends full width.
- **tabs icon:** an optional icon sits to the **right (trailing)** of the tab label.
- **side-navigation:** a vertical link column beside the page; composable with top-navigation and breadcrumb, or standalone.

---

## Content rules

- **breadcrumb:** each link short and clearly naming the page/location it represents. Order **root → leaf** (highest-level ancestor first, descending in depth to the current item).
- **breadcrumb current page (divergence):** reference system A always shows it as a required, non-linked final label; reference system B omits it by default and, if shown, makes it the last, non-interactive item. **Common ground:** if present, it is never a link. → record as a project decision.
- **tabs:** labels of one or two words, clear and specific; short enough to show in full — **never truncate, never wrap** to a second line. Secondary labels only on the contained variant.
- **pagination:** clearly indicate the current page and total pages; users need an approximate sense of data volume. Table variant: show the visible item range over the total, e.g. "1–10 of 100 items".
- **page-indicator:** dots carry no text; the active page is communicated solely by the highlighted dot.

---

## Behavior and interaction conventions

- **breadcrumb:** clicking a parent link navigates to that level; that page's link becomes the current-page label and deeper child crumbs are removed. Separators are never interactive — only page links respond to clicks. Keyboard: Tab/Shift+Tab move focus between links, Enter activates.
- **breadcrumb overflow (divergence):** with limited space, reference system B condenses middle items into an overflow-menu (ellipsis) showing the first and last two, and **never wraps** to a second line; reference system A permits links to drop to the next line and a too-wide label to break by word. → pick one policy per product and apply it consistently.
- **page-indicator:** navigate by tapping a dot (jumps to that relative page) or swiping left/right; the current dot stays highlighted. With more than 5 pages, the end dots shrink to suggest more pages and clip if they do not fit. With 6+ pages, the center dot stays highlighted from page 3 through page n−2 (sliding window).
- **pagination (numbered):** prev/next chevrons for sequential moves, numbered buttons for direct jumps; a square highlight marks the active page.
- **pagination (overflow/table):** rows-per-page dropdown, exact-page selection via a select, and prev/next buttons. Keyboard for the internal select: Space/arrow keys open and traverse, Space/Enter selects, Esc closes.
- **pagination (responsive):** at small breakpoints the rows-per-page select is removed, but the item counter and prev/next buttons are kept.
- **tabs:** switch by tapping an inactive tab or swiping content; the highlighted indicator line animates to the new selection. Keyboard: left/right arrows move between tabs; mouse: click anywhere in the tab container. States: selected, unselected, hover, focus, disabled.
- **tabs (overflow):** when intrinsic-width tabs overflow, the tab row scrolls horizontally independently of the content; the last tab aligns to the right edge at the end of scroll; a rubberband effect at the extremes signals no more tabs.
- **tabs (dismissible):** each tab has a close button; the row may offer a "+" to add new tabs.
- **tree-view:** an expandable/collapsible list that reveals nested levels on demand.

---

## Anti-patterns

| Don't | Instead | Why (user outcome) |
|---|---|---|
| Place pagination at the top of the page or above the table | Put it at the bottom; flush under a data table with no gap | Users expect the pager after the content they are traversing |
| Show only prev/next without page numbers or totals | Show current page + total pages, or item range over total | Users cannot locate themselves or judge data volume |
| Use pagination for a form's linear progression | Use progress-indicator/progress-bar or advance buttons | Pagination navigates data, not required sequential steps |
| Paginate content that fits on one page | Show all content unpaginated | Needless paging adds navigation friction |
| Show dots next to peeking (partially visible) cards | Omit the dots; the peek already signals scroll | Duplicate scroll cues add visual noise |
| Place page-indicator dots at the top of the carousel | Place them at the bottom; outside the element if full-width | Bottom placement is the learned convention |
| Use dots for 10+ pages | Use pagination or another non-sequential layout | Dots only support sequential moves and stop being countable |
| Let fixed-width tab labels clip | Ensure all labels fit; else use intrinsic width with scroll, or shorten | Clipped labels break the navigation's meaning |
| Truncate or wrap long tab labels | Use short 1–2 word labels shown in full | Unreadable labels defeat navigation |
| Use tabs to filter the same content | Use content-switcher | Tabs switch distinct content; filtering reorganizes the same content |
| Use tabs to indicate steps/progress | Use progress-indicator | Tabs imply no order or advancement |
| Replace primary navigation with a breadcrumb | Keep top/side navigation as primary; breadcrumb stays secondary | A trail alone cannot carry primary wayfinding |
| Use a breadcrumb in 1–2 level hierarchies | Omit it; rely on primary navigation | A shallow trail is redundant |
| Let the breadcrumb wrap to a second line when space is tight (system B stance) | Condense middle items into an overflow-menu showing first + last two (system A permits wrap — document the chosen policy) | Keeps the trail compact and scannable |
| Make separators or the current-page label interactive | Only parent-page links are clickable; current page, if shown, is plain text last | Non-link elements that look clickable mislead users |

---

## Machine rules

Canonical YAML per the usage-layer standard (section 6). Selectors are written against generalized concepts so they map to any DS; replace `component`/`prop`/`slot` names with the target system's equivalents. Pattern-derived `error` rules should be downgraded to `warning` until the target DS confirms them (`observed` or owner sign-off).

```yaml
- id: THR-BREADCRUMB-001
  type: threshold
  title: "Breadcrumb requires hierarchy depth >= 3"
  selector: { component: breadcrumb }
  constraint: { op: switch_to, component: primary-navigation, when: { hierarchy_depth: "<=2" } }
  rationale: "A breadcrumb only adds value when the hierarchy is deeper than two levels."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [breadcrumb, hierarchy]

- id: PAIR-BREADCRUMB-001
  type: pairing
  title: "Breadcrumb co-occurs with primary navigation"
  selector: { component: breadcrumb, context: { scope: screen } }
  constraint: { op: requires, companion: primary-navigation }   # top-navigation or side-navigation
  rationale: "Breadcrumb is secondary navigation and must never substitute for the primary."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [breadcrumb, composition]

- id: STATE-BREADCRUMB-001
  type: state-behavior
  title: "Current-page crumb is last and non-interactive"
  selector: { component: breadcrumb, props: { item: current-page } }
  constraint: { op: requires, position: last, interactive: false }
  rationale: "Current position is a label, not a destination."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [breadcrumb, content]

- id: BEH-BREADCRUMB-001
  type: state-behavior
  title: "Breadcrumb separators are not interactive"
  selector: { component: breadcrumb, props: { slot: separator } }
  constraint: { op: forbids, usage: focusable-or-clickable }
  rationale: "Only page links are interaction targets."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [breadcrumb, accessibility]

- id: CONT-BREADCRUMB-001
  type: content
  title: "Breadcrumb ordered root to leaf"
  selector: { component: breadcrumb, props: { slot: items } }
  constraint: { op: order, sequence: depth-descending }   # items[0] = highest ancestor
  rationale: "The trail must read root-to-leaf to communicate the hierarchy."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [breadcrumb, content]

- id: PLACE-BREADCRUMB-001
  type: placement
  title: "Breadcrumb single line; overflow collapses middle items"
  selector: { component: breadcrumb }
  constraint: { op: max_lines, value: 1 }
  exceptions:
    - "system A permits wrap to a second line at narrow viewport — choose one policy per product"
  rationale: "Keeps the breadcrumb compact and scannable in tight spaces."
  severity: warning
  evidence: needs_validation
  source_label: "project decision (A/B divergence)"
  tags: [breadcrumb, overflow]

- id: PLACE-BREADCRUMB-002
  type: placement
  title: "Breadcrumb above page title"
  selector: { component: breadcrumb }
  constraint: { op: position, region: top-left, below: global-header, above: page-title }
  rationale: "Canonical location users expect for orientation before the title."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [breadcrumb, placement]

- id: SUBST-BREADCRUMB-001
  type: substitution
  title: "Breadcrumb not for process steps"
  selector: { component: breadcrumb, context: { intent: step-progress } }
  constraint: { op: forbids, usage: "representing steps of a process" }
  alternatives: [progress-indicator]
  rationale: "Breadcrumb encodes location hierarchy, not sequential advancement."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [breadcrumb, substitution]

- id: ACC-BREADCRUMB-001
  type: accessibility
  title: "Breadcrumb keyboard operability"
  selector: { component: breadcrumb }
  constraint: { op: focus, target: page-links, keys: [Tab, Shift+Tab, Enter] }
  rationale: "Full keyboard operability is required."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [breadcrumb, accessibility]

- id: THR-PAGEIND-001
  type: threshold
  title: "Page-indicator max 5 dots recommended"
  selector: { component: page-indicator, props: { slot: dots } }
  constraint: { op: max_count, value: 5 }
  exceptions:
    - "count >= 6: shrink end dots to suggest more pages"
  rationale: "Five dots are countable at a glance."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, cardinality]

- id: THR-PAGEIND-002
  type: threshold
  title: "Page-indicator forbidden at 10+ pages"
  selector: { component: page-indicator }
  constraint: { op: switch_to, component: pagination, when: { page_count: ">=10" } }
  rationale: "Dots only support sequential navigation and lose legibility past ~10."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, threshold]

- id: PAIR-PAGEIND-001
  type: pairing
  title: "No page-indicator with peeking cards"
  selector: { component: page-indicator, context: { carousel: peeking } }
  constraint: { op: forbids, companion: dots }
  rationale: "Peek already signals scroll; duplicating the cue is redundant."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, pairing]

- id: PLACE-PAGEIND-001
  type: placement
  title: "Page-indicator at bottom of element"
  selector: { component: page-indicator }
  constraint: { op: position, region: bottom }
  exceptions:
    - "full-screen-width element: place dots outside the element for visibility"
  rationale: "Bottom placement is the documented convention."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, placement]

- id: STATE-PAGEIND-001
  type: state-behavior
  title: "Exactly one active dot"
  selector: { component: page-indicator, props: { slot: dots } }
  constraint: { op: exact_count, state: highlighted, value: 1 }
  rationale: "The active dot is the only position signal."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, state]

- id: STATE-PAGEIND-002
  type: state-behavior
  title: "Center dot highlight window for 6+ pages"
  selector: { component: page-indicator, context: { page_count: ">=6" } }
  constraint: { op: expr, formula: "active in [3 .. n-2] => center dot stays highlighted" }
  rationale: "Sliding-window behavior stabilizes the indicator with many pages."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [page-indicator, state]

- id: PLACE-PAGINATION-001
  type: placement
  title: "Pagination below paginated content"
  selector: { component: pagination }
  constraint: { op: position, region: bottom }
  rationale: "Both systems place the pager after the content with explicit do/don't pairs."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [pagination, placement]

- id: PLACE-PAGINATION-002
  type: placement
  title: "Pagination flush below data table"
  selector: { component: pagination, context: { paired_with: data-table } }
  constraint: { op: position, gap: 0, edge: table-bottom }
  rationale: "Table and pagination must read as one unit."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [pagination, placement]

- id: CONT-PAGINATION-001
  type: content
  title: "Pagination shows current and total"
  selector: { component: pagination }
  constraint: { op: requires, element: [current-page, total-or-item-range] }   # e.g. "x-y of z"
  rationale: "Users need to locate themselves and estimate data volume."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [pagination, content]

- id: THR-PAGINATION-001
  type: threshold
  title: "Numbered pagination max 9 pages"
  selector: { component: pagination, variant: numbered }
  constraint: { op: switch_to, variant: overflow-select, when: { page_count: ">=10" } }
  rationale: "More than nine numbered buttons do not fit or scan well."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [pagination, threshold]

- id: STATE-PAGINATION-001
  type: state-behavior
  title: "Narrow breakpoint drops rows-per-page select"
  selector: { component: pagination, context: { breakpoint: narrow } }
  constraint: { op: forbids, element: rows-per-page-select, keep: [item-counter, prev-next] }
  rationale: "Both systems converge on this responsive behavior."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [pagination, responsive]

- id: SUBST-PAGINATION-001
  type: substitution
  title: "Pagination not for linear flows"
  selector: { component: pagination, context: { intent: linear-flow } }
  constraint: { op: forbids, usage: "form steps or required sequential flow" }
  alternatives: [progress-indicator, button]
  rationale: "Pagination navigates data, not processes."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [pagination, substitution]

- id: STATE-PAGINATION-002
  type: state-behavior
  title: "Exactly one active page"
  selector: { component: pagination, props: { slot: page-buttons } }
  constraint: { op: exact_count, state: active, value: 1 }
  rationale: "The active page must be unambiguous."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [pagination, state]

- id: ACC-PAGINATION-001
  type: accessibility
  title: "Pagination select keyboard operability"
  selector: { component: pagination, props: { slot: select } }
  constraint: { op: cycle, open_keys: [Space, ArrowUp, ArrowDown], select_keys: [Space, Enter], close_keys: [Escape] }
  rationale: "Keyboard operability of the page and rows-per-page controls."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [pagination, accessibility]

- id: CARD-TABS-001
  type: cardinality
  title: "Tabs require at least 2"
  selector: { component: tabs, props: { slot: tab } }
  constraint: { op: min_count, value: 2 }
  rationale: "A single tab is not navigation between groups."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [tabs, cardinality]

- id: STATE-TABS-001
  type: state-behavior
  title: "Single selected tab"
  selector: { component: tabs, props: { slot: tab } }
  constraint: { op: exact_count, state: selected, value: 1 }
  rationale: "Tabs use exclusive selection."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [tabs, state]

- id: THR-TABS-001
  type: threshold
  title: "Fixed-width tabs max 4 on mobile"
  selector: { component: tabs, variant: fixed-width, context: { platform: mobile } }
  constraint: { op: switch_to, variant: intrinsic-width, when: { tab_count: ">4" } }
  exceptions:
    - "also switch if any label would clip"
  rationale: "Fixed width divides the container and stops fitting past four tabs."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [tabs, threshold]

- id: CONT-TABS-001
  type: content
  title: "Tab labels never truncate or wrap"
  selector: { component: tabs, props: { slot: label } }
  constraint: { op: forbids, usage: [truncation, wrap] }
  rationale: "Unreadable labels nullify the navigation."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (A+B convergent)"
  tags: [tabs, content]

- id: CONT-TABS-002
  type: content
  title: "Tab label 1-2 words"
  selector: { component: tabs, props: { slot: label } }
  constraint: { op: max_words, value: 2 }
  rationale: "Short labels avoid truncation and speed scanning."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [tabs, content]

- id: PLACE-TABS-001
  type: placement
  title: "Tab icon trails the label"
  selector: { component: tabs, props: { slot: icon } }
  constraint: { op: position, relative_to: label, side: trailing }
  rationale: "Anatomy convention places the optional icon to the right of the label."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [tabs, placement]

- id: COMP-TABS-001
  type: composition
  title: "Secondary label only on contained tabs"
  selector: { component: tabs, props: { slot: secondary-label } }
  constraint: { op: requires, prop: { emphasis: contained } }
  rationale: "Only the contained variant defines a secondary label in its anatomy."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [tabs, composition]

- id: SUBST-TABS-001
  type: substitution
  title: "Tabs not for filtering same content"
  selector: { component: tabs, context: { intent: filtering-same-content } }
  constraint: { op: forbids, usage: "showing filtered views of the same content" }
  alternatives: [content-switcher]
  rationale: "Tabs separate distinct content; filtering is a different pattern."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [tabs, substitution]

- id: SUBST-TABS-002
  type: substitution
  title: "Tabs not for progress"
  selector: { component: tabs, context: { intent: step-progress } }
  constraint: { op: forbids, usage: "representing sequential steps" }
  alternatives: [progress-indicator]
  rationale: "Tabs encode no order or advancement."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single system, B)"
  tags: [tabs, substitution]

- id: COMP-TABS-002
  type: composition
  title: "Tab panels are peers"
  selector: { component: tabs, props: { slot: panels } }
  constraint: { op: requires, usage: "same hierarchy level under one organizing principle" }
  rationale: "Tabs are peers; mixing levels confuses the information architecture."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [tabs, composition]

- id: ACC-TABS-001
  type: accessibility
  title: "Tabs arrow-key navigation"
  selector: { component: tabs }
  constraint: { op: focus, keys: [ArrowLeft, ArrowRight] }
  rationale: "Standard tablist keyboard pattern."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"
  tags: [tabs, accessibility]

- id: BEH-TABS-001
  type: state-behavior
  title: "Intrinsic-width tab overflow scrolls independently"
  selector: { component: tabs, variant: intrinsic-width, context: { overflow: true } }
  constraint: { op: expr, formula: "tab row scrolls horizontally independent of content; last tab right-aligns at scroll end" }
  rationale: "Scales to many tabs and localized labels without breaking layout."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [tabs, overflow]

- id: COMP-TREEVIEW-001
  type: composition
  title: "Tree-view requires nested data"
  selector: { component: tree-view }
  constraint: { op: requires, usage: "hierarchical data with 2+ nesting levels" }
  exceptions:
    - "flat / single-level data: use accordion or simple list"
  rationale: "Its purpose is to expose complex nested hierarchies."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [tree-view, composition]

- id: COMP-SIDENAV-001
  type: composition
  title: "Side-navigation is composable"
  selector: { component: side-navigation }
  constraint: { op: requires, usage: "may coexist with top-navigation and breadcrumb; not required to be the only navigation" }
  rationale: "Documented as composable or standalone."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single system, A)"
  tags: [side-navigation, composition]
```

---

## Designer validation points

These parts are **product intent**, not mechanical rules. Mark them `needs_validation — design owner decision` and confirm with the design owner before treating them as fixed:

- **What counts as the primary vs secondary navigation** for the product, and therefore whether a breadcrumb is allowed at all (it must never be the primary).
- **Actual hierarchy depth** of the information architecture — the trigger for using a breadcrumb (≥ 3 levels) depends on the real content tree, not the component.
- **Breadcrumb type** — location-based (static IA) vs path-based (dynamic session steps); this is an IA/engineering decision about how the trail is generated.
- **Breadcrumb current-page policy** (A/B divergence) — always show as a non-linked label vs omit by default. Pick one and document it.
- **Breadcrumb overflow policy** (A/B divergence) — overflow-menu condensation vs allowing a wrap. Pick one per product.
- **Whether views are "peer content" (tabs) or "filtered same content" (content-switcher)** — a semantic judgment about the content, not a structural check.
- **Whether a traversal is a process with required steps (progress-indicator) or free data navigation (pagination/tabs)** — depends on the flow's intent.
- **Platform/breakpoint scope** — choosing pagination (web, exact position) vs infinite-scroll/load-more (mobile, discovery) depends on the product's target platforms and the priority of exact position vs visual exploration.
- **Page-count and items-per-page expectations** that drive the numbered-vs-overflow pagination variant and the page-indicator-vs-pagination boundary — these are data-volume assumptions only the team can confirm.
- **All keyboard/focus/runtime behaviors** (breadcrumb, pagination select, tabs arrows, scroll/overflow animation) — `needs_validation — requires runtime/accessibility validation` until tested in the target DS.

Wherever the two reference systems diverge (current-page crumb, overflow handling), record the choice as an explicit project decision rather than resolving it silently.
