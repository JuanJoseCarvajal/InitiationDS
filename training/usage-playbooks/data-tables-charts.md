# Usage playbook: data-tables-charts

Archetype playbook for the documentation workflow. Derived from two anonymized public design systems (**reference system A** and **reference system B**), generalized so it applies to the data-display components of any target design system. All guidance is pattern-derived (`evidence: recommended` unless noted); divergences between the reference systems are serialized as project decisions, never silently resolved.

---

## Scope

This family covers components whose job is to **render structured data for analysis or comprehension** — comparing, sorting, filtering, scanning, or grasping a trend — rather than capturing input, executing actions, or navigating. The action and selection sub-parts (selection controls, batch action bars, overflow menus) are members only insofar as they compose into a data surface; their own contracts live in their archetypes.

| Generic component | Core contract |
|---|---|
| Data table | High-volume, spreadsheet-like grid optimized for analysis (sort, filter, search, batch actions); rigid structure with no per-instance style overrides, no cell spans, uniform row height |
| Table | Flexible layout component for smaller or paginated datasets; supports column spans, content-driven widths, custom cell content, optional header, configurable dividers and alignment |
| Chart (bar / line / area / dot) | Visualization that makes a concept, comparison, or trend understandable at a glance, built from interchangeable modules (axes, gridlines, legend, data labels) |
| Toolbar / search / filter trigger / filter tag | Global controls of a data table — locate, narrow, and summarize the dataset above the column headers |
| Selection controls / batch action bar / pagination / overflow menu / expandable row | Row-level and dataset-level affordances that compose into the table |
| Legend / axis / gridline / data label / tooltip | Chart sub-parts assembled to tune readability and precision |

### How to recognize membership in an arbitrary DS

Classify a component into this archetype when any of the following hold:

- **By name:** table, data table, data grid, data array, information table; chart, graph, bar/column chart, line chart, area chart, dot/scatter chart; legend, axis, gridline, data label; plus the table-scoped sub-parts (toolbar, filter tag, batch action bar, pagination, expandable row, column header). Common aliases worth indexing for search: data array, data grid, information table.
- **By props (concept-level, real names vary):** a **columns + rows / data array** structure; **sortable** column headers; a **selection mode** (multi vs single) with a **select-all** affordance; an **expandable / detail** row; **density / size** and **row-striping** modifiers; **grid-placement** options against the page grid; for charts, a **series + axis + scale** model with **legend** and **data-label** toggles.
- **By role/semantics:** a grid/table accessibility role that presents tabular data for comparison; a graphics/chart region that encodes values visually; toggled state is exposed as sorted/selected/expanded, not as a page change.
- **Exclusion test:** if the surface lets users **freely edit cells or enter formulas**, it is a spreadsheet application, not a data table — route out of the DS. If it needs **per-instance style overrides, cell spans, or dynamic row heights**, it is a flexible **table**, not a data table.

---

## Decision model

### Decision tree (textual)

Start from what the user must do with the data:

1. **Must the data be understood at a glance (a concept, a comparison, or a trend), rather than read as exact values?**
   - Yes → go to 2 (chart selection).
   - No — exact per-record values matter and the user must sort, filter, search, or act on rows → go to 3 (tabular selection).
2. **Choose the chart by answering three questions in order: (a) what concept must the user understand, (b) how many variables are shown, (c) does change over time matter?**
   - Compare categories or show a distribution → **bar chart**.
   - Show a trend over time → **line chart**.
   - Show a cumulative trend over time → **area chart**.
   - Show a single value or a proportion → **dot chart**.
   - Exact values matter more than the visual pattern → fall back to **data table** (it is one option in the visualization catalog).
3. **How large is the dataset and how much styling flexibility is needed?**
   - Large dataset requiring intensive analysis (sort, filter, batch actions) with a rigid spreadsheet-like structure → **data table**. Go to 4.
   - Small dataset, or paginated results, that benefits from custom styling, column spans, content-driven widths, or custom cell content → **table**.
   - So small or simple that list items communicate it better → **list**. Not this family's grid components.
4. **Which data-table variant?**
   - Display and sort only, no selection or detail → **default**.
   - User must pick rows to act on them → **with selection** (go to 5).
   - Each record carries lots of secondary detail to reveal on demand in little space → **with expansion** (detail panel below the row).
5. **How many rows may be selected at once?**
   - Several rows, with batch actions → **multi-select (checkbox)** + select-all in the header + batch action bar.
   - Exactly one row, action applies to that single item → **single-select (radio)**.

### When to use each component

- **Data table:** large datasets analyzed as a whole (sort, filter, search, batch actions); navigating to one specific record to finish a task; listing the totality of a user's resources (inventories, instances, files) — the canonical "resource view".
- **Table:** fewer rows or paginated results where comparison and styling flexibility matter; when column spans, content-driven widths, custom cell presets, or an omittable header are needed.
- **Chart:** when the goal is glanceable comprehension; pick the type with the three-question tree above.
- **Bar chart:** compare categories or show a distribution. **Line chart:** trends over time. **Area chart:** cumulative trends over time. **Dot chart:** single values or proportions.
- **Expandable-row variant:** present large amounts of per-record data in little space, revealed under the row on demand.
- **Search (in toolbar):** when users locate records by text. **Pagination:** optional, when navigating data as pages beats infinite scroll.

### Confusable pairs (X vs Y)

| Pair | Use the first when | Use the second when | Discriminating dimension |
|---|---|---|---|
| Table vs data table | Few rows or paginated results; custom styling, column spans, content-driven widths, cell presets needed | Large volumes needing intensive analysis (sort, filter, search, batch) with rigid spreadsheet structure (no overrides, no spans, no dynamic heights) | Volume + styling flexibility vs analysis power |
| Chart vs data table | The user must grasp a concept, comparison, or trend immediately, especially over time | Exact per-record values matter more than the visual pattern, and the user must sort/filter/act | Glanceable pattern vs precise values |
| Multi-select (checkbox) vs single-select (radio) | The user may select several rows and apply batch actions | Selection is mutually exclusive; the action applies to one item | Selection cardinality + resulting action |
| Inline icon buttons vs overflow menu | Fewer than 3 actions per row — inline reduces clicks | 3 or more actions per row — group them to avoid crowding | Action count per row + clicks |
| Bar chart vs line chart | Comparing discrete categories or showing a distribution | Showing the evolution of continuous values over time | Type of comparison + time dimension |
| Default data table vs with-expansion | All relevant data fits the visible columns | Each record has much secondary detail best revealed on demand in little space | Detail per record + vertical space |
| Wrap vs truncate (cell content) | Reading the full text is essential to the task | Density and uniform row heights matter more; full text available elsewhere | Text integrity vs height uniformity |
| Data table vs spreadsheet app | Display and analyze read-only data | Free cell editing or formulas are required | Read/analyze vs author/compute |

---

## Variant and size selection

Map these concept-level dimensions onto the target DS's real variant and prop names.

### Data table — variant

| Option | Use when |
|---|---|
| Default | Only display and sort are needed; no selection or expansion. |
| With selection | The user must pick rows to apply actions (individual or batch). |
| With expansion | Much information per record must fit in little space; detail lives in an expandable panel below the row. |

### Data table — selection mode

| Option | Use when |
|---|---|
| Checkbox (multi-select) | Several rows may be selected and batch actions executed. Pairs with a select-all checkbox in the header. |
| Radio (single-select) | Selection is exclusive — one row at a time — with actions applied to that single item. No select-all. |

### Data table — size / density

Both systems expose a size/density axis; reference system B defines exactly five row sizes (concept-level: extra-small, small, medium, large, extra-large). Choose by information density and context. **The header row must always use the same size as the body rows** (vertical rhythm). Reference system A exposes an equivalent size and cell-density control.

### Data table — row striping (modifier)

Use alternating row backgrounds (zebra striping) for dense data where scanning long rows horizontally is hard. **Divergence:** reference system A makes striping the table's default style; reference system B treats it as an optional modifier. Record the chosen default as a project decision.

### Data table — grid placement

| Option | Use when |
|---|---|
| Wide (default) | Maximum breathing room between the table and adjacent components; text aligns to the grid columns. |
| Narrow | The table should hang into the gutter so its text aligns with the page's running text. |
| Condensed | Very dense layouts with no gutter space — use with care so no unwanted visual relationships form with neighbors. |

### Table — formatting dimensions

| Dimension | Option | Use when |
|---|---|---|
| Header | With / without header row | Omit the header only when column meaning is obvious from context. |
| Dividers | Rows / columns / both / none | Reinforce the reading direction you want to emphasize. |
| Vertical alignment | Top / center / bottom | Match the cell height and content type. |
| Horizontal alignment | Left / center / right | Match the column's data type (e.g., right for numerics). |
| Margins | Flushed | When table content must align with content outside the table. |
| Overflow | Wrap / truncate | Wrap when full text is essential; truncate when density and uniform height matter — keep one strategy per column. |
| Cell content | Standard cell presets | Prefer presets that compose other system components before building custom cells. |
| Width | Content/container-driven | Table sizes column widths by content and usually adopts the surrounding container width. |

### Chart — module options

| Dimension | Option | Use when |
|---|---|---|
| Legend marker | Line / square / circle | Match the marker to the chart's series type. |
| Gridlines | Dual gridlines / dotted lines | Match the level of reading precision the chart requires. |
| Data labels | Always shown / interaction-only | Show on interaction when space is too tight for non-overlapping labels. |

---

## Placement and layout

- **Title and optional description** sit above everything, before the toolbar and the column headers (title required, description optional).
- **Toolbar** with search and global table settings sits between the title and the column headers.
- **Search** sits in the top-left of the data table (reference system A specifies a small search with 12px padding; map to the target DS's spacing token).
- **Filter trigger** (small pill-style button) sits top-left or immediately to the right of the search.
- **Applied-filter tags** appear next to the toolbar and stack as filters are added.
- **Selection controls** (checkbox or radio) always occupy the first (left) column; the select-all checkbox lives in the header row (multi-select only).
- **Sort controls** live exclusively in the column headers, indicated by an arrow/chevron icon on hover and when active.
- **Pagination** sits at the foot of the table.
- **Batch action bar** appears at the top of the table when rows are selected, replacing the search and filter UI for the duration of the selection.
- **Row-level actions** appear at the right of the row on hover; they may cover part of the row content.
- **Expansion chevrons** sit at the start of the row; the detail panel opens immediately below it.
- **Sticky header row** stays fixed during vertical scroll; if a header column also exists, it stays fixed only for horizontal scroll.
- **Grid placement** offers three modes against the page grid — wide (default), narrow (hangs into the gutter), condensed (no gutter space).
- **Charts:** leave enough room for data labels not to overlap; if space is scarce, show labels only on interaction.

---

## Content rules

- **Header row:** uses bold weight to distinguish it from the body; always renders at the same size as the body rows.
- **Title and description:** title is mandatory in the full anatomy; description is optional and adds context.
- **Search matches:** highlight the matched substring in bold within results.
- **Filter tags:** each applied filter is summarized as a tag stating its criterion, with an "x" to remove it; multiple tags stack.
- **Filter dropdown:** lists each filterable column with an icon indicating its data type.
- **Batch action bar:** shows the count of selected items, the applicable actions, and a cancel button.
- **Chart data labels:** must never overlap — reword, space them out, or defer their appearance to interaction.
- **Cell content:** may wrap or truncate per use case; pick one strategy consistently per column.
- **AI-generated content:** signal with the system's AI style and label at the matching granularity — whole table, row, column, or cell (only if the target DS defines an AI treatment).

---

## Behavior and interaction conventions

- **Sorting lives in the header.** On hover, the header background darkens and the sort icon appears. **Divergence:** reference system A defines a three-state click cycle — 1st click sorts descending (persistent dark icon), 2nd click sorts ascending (chevron up), 3rd click clears the sort (icon returns to gray and disappears on hover-out); reference system B prescribes only ascending/descending with an arrow on hover and when active. **Resolution:** adopt the three-state cycle, but the ascending/descending pair is the minimum contract. Record as a project decision.
- **String columns are the only data type that does not support sorting.**
- **Row hover is always enabled:** the entire row darkens to aid horizontal column scanning (both systems; do not disable).
- **Select-all checkbox** (header, multi-select only) selects or deselects all *visible* rows.
- **Selecting any row activates batch mode:** the batch action bar appears and the search/filter UI is hidden; exit with cancel or by deselecting all.
- **Row-level actions** are revealed on row hover and positioned at the right; they may cover part of the row content.
- **Inline vs overflow:** if an overflow menu would hold fewer than 3 options, keep the actions inline as icon buttons to reduce clicks.
- **Expandable rows:** clicking the chevron toggles a detail panel immediately below the row.
- **Advanced filtering flow (numbered):** 1) the trigger opens a dropdown of filterable columns with their data types; 2) choosing a column shows the filter control appropriate to that type; 3) applying a filter creates a summary tag; 4) multiple filters stack; 5) the "x" on each tag removes that filter.
- **Filter control by data type:** categorical/boolean, date/time, or numeric — a deterministic data-type → control mapping.
- **Sticky regions:** the header row stays fixed on vertical scroll to keep column context; a header column, if present, stays fixed only on horizontal scroll.
- **Charts are modular:** assembled from interchangeable modules (gridlines, axes, labels, legend) for customization without breaking consistency. When chart space is scarce, labels appear only on interaction (hover/tap).
- **Accessibility:** the entire data table — including advanced states (selection, expansion, sort) — must be keyboard-operable and screen-reader compatible; click/tap targets must cover all interactive objects (selection checkboxes, cells, expansion icons, overflow menus, toolbar buttons).

---

## Anti-patterns

| Don't | Instead | Why |
|---|---|---|
| Let chart data labels overlap one another | Guarantee room for all labels, or show them only on interaction when space is scarce | Overlapping labels become unreadable |
| Use a data table for a small dataset that would benefit from custom styling | List or simple table | The data table imposes a rigid structure; small sets read better with custom styling |
| Use a data table as a replacement for a spreadsheet application | A dedicated spreadsheet tool | The data table displays and analyzes; it does not allow free cell editing or formulas |
| Force style overrides, cell/column spans, or dynamic row heights on a data table | The table component, which supports spans and dynamic sizing | The data table is a strict grid with stricter requirements than the rest of the library |
| Hide a set of fewer than 3 row actions in an overflow menu | Show them inline as icon buttons | Inline actions reduce clicks |
| Use a header row size different from the body row size | Always match the header size to the chosen row size | A mismatched header breaks vertical rhythm |
| Disable the row hover state | Keep it always enabled | Row hover aids horizontal column scanning |
| Keep search and filters visible while rows are selected | Replace that zone with the batch action bar for the duration of the selection | Avoids contradictory control states during selection |
| Use condensed grid placement (no gutter) without checking the surroundings | Verify no unwanted visual relationships form with neighbors; prefer wide by default | Condensed can visually couple the table to adjacent UI |
| Offer sorting on free-text (string) columns | Limit sorting to sortable types (numeric, date, categorical, boolean) | String is the one type without sort support |
| Place selection controls anywhere but the first column | First (left) column; select-all in the header | A consistent, conventional selection position |
| Omit the count, actions, or cancel button from the batch action bar | Show selected count, applicable actions, and a cancel control | Users need to see scope and an exit from batch mode |

---

## Machine rules

Canonical serialization per the usage-layer standard (section 6). All rules are pattern-derived: `evidence: recommended` (or `needs_validation` where flagged). **Per evidence policy 7.2, treat `error` severities as `warning` in a target DS until confirmed by observation or design-owner sign-off.** Component names in selectors are generic — map them to the target DS's actual component ids.

```yaml
# --- data table vs table vs spreadsheet (substitution / threshold) ---
- id: THR-DATATBL-001
  type: threshold
  title: "Small datasets use list or table, not data table"
  selector: { component: data-table }
  constraint: { op: switch_to, component: [list, table], when: { dataset_size: small } }
  rationale: "The data table is optimized for large volumes; small sets read better with custom styling."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: SUBST-DATATBL-001
  type: substitution
  title: "Data table is not a spreadsheet application"
  selector: { component: data-table, context: { intent: free-cell-editing } }
  constraint: { op: forbids, usage: "free cell editing or formula entry" }
  alternatives: [spreadsheet-application]
  rationale: "The data table displays and analyzes read-only data; it does not author or compute."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: COMP-DATATBL-001
  type: composition
  title: "Data table cells cannot span rows or columns"
  selector: { component: data-table }
  constraint: { op: forbids, usage: "row-span or column-span on cells" }
  alternatives: [table]
  rationale: "The data table is a strict spreadsheet-like grid; spans require the table component."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: COMP-DATATBL-002
  type: composition
  title: "Uniform row height; no dynamic heights"
  selector: { component: data-table }
  constraint: { op: forbids, usage: "dynamic per-row heights; all rows share one height" }
  alternatives: [table]
  rationale: "Explicit structural restriction of the data table."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: COMP-DATATBL-003
  type: composition
  title: "No per-instance style overrides on data table"
  selector: { component: data-table }
  constraint: { op: forbids, usage: "per-instance style overrides" }
  alternatives: [table]
  rationale: "The data table has stricter requirements than the rest of the library."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-TBL-001
  type: placement
  title: "Table adopts the surrounding container width"
  selector: { component: table }
  constraint: { op: equals, prop: width, value: container-content-width }
  rationale: "The table is a flexible layout component sized by content."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- size and density ---
- id: PAIR-DATATBL-001
  type: pairing
  title: "Header row size matches body row size"
  selector: { component: data-table, props: { slot: header-row } }
  constraint: { op: equals, prop: size, value: body-row-size }
  rationale: "Keeps a coherent vertical rhythm between header and body."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CARD-DATATBL-001
  type: cardinality
  title: "Row size from the defined density set"
  selector: { component: data-table, props: { slot: row } }
  constraint: { op: one_of, prop: size, value: [extra-small, small, medium, large, extra-large] }
  rationale: "Reference system B defines exactly five row sizes; map to the target DS density scale."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- row actions threshold ---
- id: THR-ROWACT-001
  type: threshold
  title: "Fewer than 3 row actions render inline"
  selector: { component: data-table, props: { slot: row-actions } }
  constraint: { op: switch_to, component: inline-icon-buttons, when: { actions_count: "<3" } }
  exceptions:
    - "3 or more actions: group them in an overflow menu"
  rationale: "Inline actions reduce unnecessary clicks."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- sorting ---
- id: BEH-DATATBL-001
  type: state-behavior
  title: "Sort cycle in the column header"
  selector: { component: data-table, props: { slot: sortable-column-header }, context: { event: click } }
  constraint: { op: cycle, states: [descending, ascending, unsorted] }
  exceptions:
    - "Minimum contract is ascending/descending with a visible icon on hover and when active; the unsorted reset state is reference-system-A only"
  rationale: "Both systems place sorting in the header with an arrow icon; one adds a third reset state."
  severity: warning
  evidence: needs_validation
  source_label: "design owner decision (divergent reference patterns)"

- id: STATE-DATATBL-001
  type: state-behavior
  title: "String columns are unsortable"
  selector: { component: data-table, props: { column_type: string } }
  constraint: { op: forbids, element: sort-control }
  rationale: "String is the only data type without sort support."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-DATATBL-001
  type: placement
  title: "Sort affordance lives only in the header"
  selector: { component: data-table, props: { slot: sorting } }
  constraint: { op: position, value: "column-header; icon visible on hover, persistent when active" }
  rationale: "Convergent convention in both reference systems."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

# --- row hover ---
- id: STATE-DATATBL-002
  type: state-behavior
  title: "Row hover always enabled"
  selector: { component: data-table, props: { slot: row } }
  constraint: { op: requires, usage: "hover state changing the full row background" }
  rationale: "Aids horizontal column scanning."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

# --- selection ---
- id: PLACE-DATATBL-002
  type: placement
  title: "Selection controls occupy the first column"
  selector: { component: data-table, context: { selectable: true } }
  constraint: { op: position, value: first-left-column }
  rationale: "Convergent placement convention in both reference systems."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: PAIR-DATATBL-002
  type: pairing
  title: "Selection control matches selection cardinality"
  selector: { component: data-table, context: { selectable: true } }
  constraint: { op: pairs, value: { multi-select: checkbox, single-select: radio } }
  rationale: "The control must communicate the selection cardinality."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PAIR-DATATBL-003
  type: pairing
  title: "Select-all only in multi-select, in the header, scoped to visible rows"
  selector: { component: data-table, props: { slot: select-all-checkbox } }
  constraint: { op: requires, usage: "exists only in multi-select; placed in the header row; toggles all visible rows" }
  rationale: "Behavior described by both systems; the 'visible rows' scope is reference-system A."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

# --- batch action bar ---
- id: STATE-BATCH-001
  type: state-behavior
  title: "Batch action bar visible iff a row is selected"
  selector: { component: batch-action-bar }
  constraint: { op: expr, value: "visible == (count(selected_rows) >= 1)" }
  rationale: "Selecting any row activates batch mode in both systems."
  severity: error
  evidence: recommended
  source_label: "reference systems A+B (convergent)"

- id: STATE-BATCH-002
  type: state-behavior
  title: "Batch bar replaces the search/filter toolbar"
  selector: { component: data-table, props: { slot: toolbar } }
  constraint: { op: forbids, usage: "search and filter UI visible while batch mode is active" }
  exceptions:
    - "Reference system B superimposes the bar at the top rather than fully replacing the toolbar"
  rationale: "Avoids contradictory control states during selection."
  severity: warning
  evidence: needs_validation
  source_label: "design owner decision (divergent reference patterns)"

- id: CONT-BATCH-001
  type: content
  title: "Batch bar shows count, actions, and cancel"
  selector: { component: batch-action-bar }
  constraint: { op: requires, element: [selected-count, applicable-actions, cancel-button] }
  rationale: "Users need selection scope and an exit from batch mode."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- search ---
- id: PLACE-SEARCH-001
  type: placement
  title: "Search top-left of the table"
  selector: { component: data-table, props: { slot: search-input } }
  constraint: { op: position, value: "top-left; small size; 12px padding" }
  rationale: "Reference system A spec; B also places search in the top toolbar (map px to a token)."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: CONT-SEARCH-001
  type: content
  title: "Matched substrings highlighted bold"
  selector: { component: data-table, props: { slot: search-results } }
  constraint: { op: requires, usage: "matched substring rendered bold" }
  rationale: "Match feedback for the user."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- filtering ---
- id: PLACE-FILTER-001
  type: placement
  title: "Filter trigger near the search"
  selector: { component: data-table, props: { slot: filter-trigger } }
  constraint: { op: position, value: "top-left or immediately right of the search; small pill button" }
  rationale: "Placement prescribed by reference system A."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PAIR-FILTER-001
  type: pairing
  title: "Filter control selected by column data type"
  selector: { component: data-table, props: { slot: filter-panel } }
  constraint: { op: pairs, value: { categorical-or-boolean: category-control, date-time: date-control, numeric: numeric-control } }
  rationale: "Deterministic data-type → filter-control mapping."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-FILTER-001
  type: state-behavior
  title: "Each applied filter is a dismissible stacking tag"
  selector: { component: data-table, props: { slot: filter-tag } }
  constraint: { op: requires, usage: "summary tag with an 'x' that removes the filter; tags stack across multiple filters" }
  rationale: "Lets users see and undo each criterion individually."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- header / sticky / expansion / pagination / title ---
- id: CONT-DATATBL-001
  type: content
  title: "Header row text is bold"
  selector: { component: data-table, props: { slot: header-row } }
  constraint: { op: requires, usage: "bold weight" }
  rationale: "Distinguishes the header from the body."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: STATE-DATATBL-003
  type: state-behavior
  title: "Header row sticky on vertical scroll"
  selector: { component: data-table, props: { slot: header-row } }
  constraint: { op: requires, usage: "fixed during vertical scroll" }
  rationale: "Preserves column context during analysis."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: STATE-DATATBL-004
  type: state-behavior
  title: "Header column sticky on horizontal scroll only"
  selector: { component: data-table, props: { slot: header-column } }
  constraint: { op: requires, usage: "if a header column exists, it is fixed only during horizontal scroll" }
  rationale: "Conditional rule explicit in reference system A."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: BEH-DATATBL-002
  type: state-behavior
  title: "Expansion panel opens below the row"
  selector: { component: data-table, props: { slot: expandable-row } }
  constraint: { op: requires, usage: "chevron toggles a detail panel immediately below the row" }
  rationale: "Reference system B expansion pattern."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-DATATBL-003
  type: placement
  title: "Pagination at the foot of the table"
  selector: { component: data-table, props: { slot: pagination } }
  constraint: { op: position, value: table-bottom }
  rationale: "Reference system B anatomy."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: PLACE-DATATBL-004
  type: placement
  title: "Title and description precede the toolbar and headers"
  selector: { component: data-table, props: { slot: title } }
  constraint: { op: order, value: [title, toolbar, column-headers] }
  rationale: "Anatomy order in reference system B."
  severity: warning
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: STATE-DATATBL-005
  type: state-behavior
  title: "Row-level actions revealed on hover, positioned right"
  selector: { component: data-table, props: { slot: row-actions }, context: { event: hover } }
  constraint: { op: position, value: "row-right; revealed on hover (may cover part of the content)" }
  rationale: "Behavior described by reference system A."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- charts ---
- id: CONT-CHART-001
  type: content
  title: "Chart data labels never overlap"
  selector: { component: chart, props: { slot: data-labels } }
  constraint: { op: forbids, usage: "overlapping labels; if space is tight show labels only on interaction" }
  rationale: "Explicit do/don't pair in reference system A."
  severity: error
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

- id: SUBST-CHART-001
  type: substitution
  title: "Bar chart compares categories; line chart shows time trends"
  selector: { component: chart }
  constraint: { op: pairs, value: { compare-categories: bar-chart, distribution: bar-chart, trend-over-time: line-chart, cumulative-trend: area-chart, single-value-or-proportion: dot-chart } }
  rationale: "Deterministic concept → chart-type mapping from the three-question tree."
  severity: info
  evidence: recommended
  source_label: "pattern-derived (single reference system)"

# --- accessibility and AI ---
- id: A11Y-DATATBL-001
  type: accessibility
  title: "Full keyboard and screen-reader operability"
  selector: { component: data-table }
  constraint: { op: requires, usage: "all states (selection, expansion, sort, toolbar) operable by keyboard and announced to screen readers; click targets cover all interactive objects" }
  rationale: "Reference system B reports mandatory keyboard and screen-reader testing on basic and advanced states."
  severity: error
  evidence: needs_validation
  source_label: "requires runtime/accessibility validation"

- id: STATE-DATATBL-006
  type: state-behavior
  title: "AI-generated content labeled at the right granularity"
  selector: { component: data-table, context: { ai_generated: true } }
  constraint: { op: requires, usage: "AI style/label applied at table, row, column, or cell granularity" }
  rationale: "Transparency about data origin; applies only if the target DS defines an AI treatment."
  severity: warning
  evidence: needs_validation
  source_label: "design owner decision"
```

---

## Designer validation points

These items are **product intent** or **divergent patterns**, not derivable from a single convergent source. Mark them `needs_validation` with the appropriate `source_label` and obtain sign-off before publishing or enforcing:

1. **Sort cycle states.** Reference systems diverge: a three-state cycle (descending → ascending → unsorted) vs an ascending/descending pair only. Decide whether the target DS exposes the reset state; the asc/desc pair is the floor.
2. **Row striping default.** One reference makes zebra striping the default; the other treats it as an optional modifier. Pick the target DS's default and apply it consistently.
3. **Batch-mode toolbar handling.** One reference fully replaces the search/filter toolbar with the batch bar; the other superimposes the bar on top. Choose one and record it.
4. **Dataset-size threshold.** "Small dataset → list/table" has no numeric boundary in the corpus; define the target DS's switch point or treat it as a judgment call.
5. **Row-action count threshold.** The "< 3 actions → inline" rule comes from a single reference system; confirm or adjust before enforcing as more than a suggestion.
6. **Row size scale.** The five-size density set is reference-system specific; map to the target DS's documented density scale and confirm the enumeration.
7. **Grid-placement applicability.** Wide/narrow/condensed placement depends on the product's page grid; confirm the grid exists and that condensed will not couple the table to neighbors.
8. **Spacing and padding values.** The 12px search padding (and any other concrete measure) is a reference value; map it to the target DS's spacing tokens.
9. **Filter-control mapping.** The data-type → filter-control mapping (categorical/boolean, date/time, numeric) reflects one reference system; confirm the target DS's filter control inventory.
10. **AI-presence labeling.** AI styling/labels and their granularity apply only if the target DS defines an AI treatment.
11. **Accessibility behaviors.** Keyboard operability and screen-reader announcements for advanced states require runtime/accessibility validation in the target DS.
12. **Severity confirmation.** All `error`-severity machine rules above are pattern-derived; per the evidence policy they run as `warning` until the target DS confirms them by observation or owner decision.
```
