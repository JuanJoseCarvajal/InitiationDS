# Usage layer patterns

Internal standard for the usage layer of component documentation. Writer agents in the workflow must read this document before producing any "Usage" content. It synthesizes a cross-cutting analysis of 13 usage pages from two public design systems, anonymized as **reference system A** and **reference system B**. All patterns are paraphrased and generalized; no source text is quoted.

---

## 1. Purpose and scope

**Purpose.** Define how the usage layer of a component page is structured, worded, illustrated, serialized, and evidence-marked, so that any writer agent produces pages that are consistent, auditable, and machine-consumable.

**Scope.** Covers only the Usage tab content defined in the content style guide (Overview, When to use, When not to use, Variants, Anatomy, Formatting, Content, Behavior, Related components, References). It does not cover Style specs, Code API, or the Accessibility tab, except where usage rules carry accessibility consequences.

**Governance decision.** Reference system B uses a fixed, predictable scaffold on every page; reference system A allows ad hoc component-specific sections. This standard adopts the **fixed scaffold as the contract** and channels free-form expressiveness exclusively into the "Variant or use-case detail" section (see 2.3). Pages must also **scale down gracefully**: a simple component collapses to the minimal template instead of padding empty sections.

---

## 2. Usage-layer section taxonomy

### 2.1 Master table

Canonical order = table order. "Required when" determines whether a section may be omitted.

| # | Section | Intent | Required when | Format |
|---|---|---|---|---|
| 1 | Title + definition | Identify the component; define it in ≤ 2 sentences (what it is + what it lets users do) | Always | H1 + short paragraph or blockquote |
| 2 | Metadata | Category, maturity status, common alternative names (searchable synonyms) | Always (recommended) | Key: value lines |
| 3 | Principles | 3–4 design values governing the component | Foundational components only (action, navigation) | H3 per principle + 1 sentence |
| 4 | Overview | What problem it solves and how it fits a flow | Always | 1–2 short paragraphs |
| 5 | When to use | Scenarios where this component is the right choice | Always | 2–5 bullets: bold criterion + brief justification |
| 6 | When not to use | Anti-scenarios; every item names the alternative component | Always (merge into When to use as a note if no real anti-scenarios) | Bullets, each ending "use {alternative} instead" |
| 7 | Variants | Catalog of functional variants and their purpose | Component has ≥ 2 functional variants | 2-column table: variant \| use for (one sentence; cardinality limits embedded) |
| 8 | Anatomy | Inventory of parts, marked required vs optional | Always | Annotated image + numbered list matching the numbers |
| 9 | Hierarchy and emphasis | Coexistence rules between emphasis levels (single primary, valid pairings) | Action components or components with emphasis levels | Prose + Do/Don't pair |
| 10 | Formatting | Sizes, alignment, screen position, grid relation, width | Component has layout rules (sizing tables, placement) | H3 per topic; mapping tables (size \| use case) with pairing column |
| 11 | Content | Microcopy rules per text element (label, title, body, helper, placeholder, action) | Always for components with text | Bullets: **element:** telegraphic rule fragments |
| 12 | Behavior | States and interactions: focus, keyboard, hover, loading, validation, dismissal, sorting | Always | H3 per interaction; state table (state \| when); A-vs-B tables for confusable pairs |
| 13 | Overflow and truncation | What happens with long text/data; line maximums; when to switch component | Component displays variable-length text | Prose + Do/Don't |
| 14 | Responsive / breakpoints | Behavior per viewport range, with concrete measures | Component has viewport-specific adaptation | H3 per range + specs (the only sections allowed concrete numbers are 10, 12, 14) |
| 15 | Variant or use-case detail | One section per variant or scenario with rules not covered by the variants table | A variant has its own rules | H2/H3 per variant: scene + rules + Do/Don't (controlled free zone) |
| 16 | Modifiers | Stylistic variations that do not change structure (contrast, striping, danger) | Modifiers exist | H3 per modifier |
| 17 | AI presence | Visual treatment when content is AI-generated | The system defines AI treatment and the component supports it | Prose + scope note (full vs partial) |
| 18 | Accessibility testing status | Transparency about what has been tested | The system maintains audits | Fixed table: test type \| status (feeds the Accessibility tab) |
| 19 | Related components | Redirect readers who landed on the wrong page | Always | Annotated list: neighbor + the criterion that routes to it (never a bare list) |
| 20 | References | Sources used for the page | Always (per style guide) | Plain list |

### 2.2 Granularity rules

- **Definition (1):** one idea only — what it is and what it is for. No variants, no exceptions. First sentence defines; second states the user outcome (per the content style guide).
- **When (not) to use (5–6):** scenario-level granularity, not feature-level. Golden rule: a "do not use" without a named alternative is an editorial defect.
- **Anatomy (8):** visible-part granularity; mark (required)/(optional); list numbers must match image annotations.
- **Variants (7):** one row per variant, one sentence per purpose. Detail lives in section 15, never in the table.
- **Behavior (12):** one subsection per interaction mechanic. Use comparison tables for confusable state pairs (disabled vs read-only, etc.).
- **Platform and safety restrictions** are flagged inline in bold within Usage/Behavior ("web only", with the other-platform alternative), not as a separate section.

### 2.3 Minimal template

Validated by the corpus: a simple component may collapse to **Title + metadata → definition → Usage (when/where, platform scope, essential behavior in one paragraph) → Related components**. Never pad empty sections.

---

## 3. Normative writing formulas

### 3.1 Voice

| Rule | Description |
|---|---|
| Imperative to the designer | Rules use the imperative with implicit "you": "Use…", "Avoid…". Never "you should". |
| End user in third person | "the user / users / people". Never confuse the reader (designer) with the end user. |
| Declarative present for behavior | Component behavior is stated as fact: "Selecting an option closes the menu." |
| No first person | Never "we recommend"; use the modal grade or "(recommended)". |
| One rule = one sentence | Reason or alternative goes in a separate sentence or after an em dash. |

### 3.2 Strength grades

Grade strength with the verb, never with decorative adverbs. Never mix grades in one sentence.

| Grade | Marker | When | Template |
|---|---|---|---|
| **never** | "Never…" / "should never" | Safety, accessibility, data integrity | `{Component} should never {behavior}, as this could {harm to user}.` |
| **must** (firm prohibition) | "Do not…" | Clear anti-pattern, no exceptions | `Do not use {X} for {Y}. Use {Z} instead.` |
| **must** (positive) | "Use…" / "always" | Required or default practice ("must" as a word is rarely written; the bare imperative carries it) | `Use {X} to {user goal}.` |
| **should** | "Avoid…" | Discouraged, professional judgment allowed | `Avoid {practice} when possible. Instead, {alternative}.` |
| **should** (caution) | "…sparingly" / "Be mindful of…" | Valid but easily abused | `Use {X} sparingly — {why it becomes disruptive}.` |
| **consider** | "Consider…" | Context-dependent option | `Consider {alternative} for {context}.` |
| **may** | "can" / "is optional" | Available capability, no stance | `{Element} can {capability}. {Constraint}.` |

Exceptions are marked explicitly with the literal label `Exception:` immediately after the rule, never diluted inside it.

### 3.3 Core formula catalog

| ID | Formula | Template |
|---|---|---|
| F-01 | Component definition | `{Components} are {category} that let {users} {core action}.` (1–2 sentences, 12–25 words) |
| F-02 | When-to-use bullet | `To {user goal}.` / `If a user must {task}…` / `{Verb}-ing {scenario}.` |
| F-03 | When-not-to-use with redirect | `Do not use {X} for {Y} — use {Z} instead.` (the single most important formula) |
| F-04 | Prohibition with user reason | `Do not {practice} — {consequence for the user}. {Alternative}.` (order is fixed: rule → consequence → alternative) |
| F-05 | Avoid + Instead + If required | `Avoid {practice}. Instead: {alternatives}. If {practice} is required, {mitigation}.` |
| F-06 | Cardinality | `Use {exactly one \| at most N \| 2–3} {element} per {scope}.` Thresholds always as digits with explicit scope. |
| F-07 | A-vs-B comparison table | Columns = the two concepts; rows = objective, checkable criteria. |
| F-08 | Variant → purpose table row | `\| {Variant} \| {use case}. {Constraint}. \|` |
| F-09 | Numbered interaction sequence | Steps 1-2-3, each "interaction: system response", one sentence per step. |
| F-10 | Platform restriction | `{Rule} ({platform} only). On {other platform}, use {alternative}.` (the cross-platform alternative is mandatory) |
| F-11 | Do caption | `Do {imperative rule} {to \| so that} {user benefit}.` |
| F-12 | Don't caption | `Don't {specific anti-pattern} — {redirect or consequence}.` |
| F-13 | Microcopy bullet | `**{Element}:** {fragment}. {fragment}. {prohibition}.` (telegraphic fragments, not full sentences) |
| F-14 | Declarative behavior | Present tense; bold marks only data the reader must retain (counts, never/always, key states). |

### 3.4 The user-reason rule

**Every restrictive rule (never / do not / avoid) carries a reason expressed as a user outcome** — comprehension, accessibility, safety, cultural inclusion, efficiency, loss prevention, attention load, scannability. Never aesthetics or taste.

- Order: rule first, reason second. One reason per rule — the strongest.
- Obvious conventions (sentence case, alignment defaults) are stated without a reason.
- External standards (e.g., WCAG criteria) appear only as a terse backing reference at the end, never as the main argument.

### 3.5 Length budgets

| Unit | Target | Maximum |
|---|---|---|
| Normative sentence | 8–18 words | 25 words |
| Rule + reason | 20–35 words | 40 words |
| Do/Don't caption | 10–22 words | 1 sentence (2 if redirecting) |
| When-(not)-to-use bullet | 5–14 words | 1 line |
| Table cell (purpose/use) | 3–15 words | 2 short fragments |
| Section paragraph | 2–4 sentences | 5; beyond that, convert to list or table |

### 3.6 Format selection

- **Table** when there is a parallel mapping (variant→use, size→case, state→when), an A-vs-B comparison, or values with units. Headers must be functional ("Use for", "Purpose"), never generic.
- **List** when rules are heterogeneous (content rules, when-to-use) or after an "Instead:". Numbered lists only for real sequences.
- **Prose** for definitions, cause-and-effect behavior, and single rules with their reason. Never build a table for fewer than 3 items.
- Tables never contain long prohibitions; prohibitions live in lists or Do/Don't captions.

### 3.7 Microcopy baseline

Verb + noun for action labels ("Create project"); active verbs over passive ("Save changes", not "Done"); sentence case everywhere; titles without final period; field labels without trailing colon; modal title mirrors its trigger button label; body never repeats the title — it adds resolution and next step; one action per notification, 1–2 words; placeholder is a hint, never essential information; mark only the minority of fields (required or optional, whichever is fewer); normative qualifiers in parentheses glued to the term: "(required)", "(optional)", "(web only)".

---

## 4. Decision framework patterns

How the usage layer answers "which component / variant / emphasis do I use?". Seven mechanisms, combinable within one page.

### 4.1 X-vs-Y comparison tables (component vs component)

For two components teams systematically confuse (action vs navigation). 3–4 rows maximum — the table discriminates, it does not document. Canonical rows: **Purpose** (what each does), **Labels** (how each is worded — the most operational criterion: verb = action, destination = navigation), **Context** (where each is common). Place inside Usage, before the variants table.

### 4.2 Binary attribute matrices (state vs state)

For visually similar states with different semantics (disabled vs read-only; hidden vs collapsed). Rows are **QA-checkable capabilities** (focusable? in tab order? value submitted?); cells strictly Yes/No. If a cell needs nuance, the criterion is wrong. Follow the matrix with a one-line definition of each state and when to choose it.

### 4.3 Variant → purpose tables with embedded cardinality

One row per variant, ordered by descending emphasis or frequency. The purpose cell answers "what for?" and, where applicable, "with what limit?" ("main action; appears once per screen"). Keep emphasis types (primary/secondary/tertiary) and semantic variants (danger) in **separate tables** when orthogonal.

### 4.4 Emphasis hierarchy with semantic role mapping

- Define the emphasis scale **once** (button page) and reference it everywhere else; never redefine.
- Fixed role mapping: primary = the action the user will most likely take; secondary = supporting actions (and icon-only buttons, which benefit from background protection); tertiary/ghost = dismissive actions (cancel, skip, dismiss).
- Hard rule: never two highest-emphasis elements in the same group; combine high with medium.
- **Container contracts:** each container component documents its button contract (how many, which variants, order, alignment) — e.g., transactional dialog = cancel (secondary) + primary; danger dialog **replaces** (never adds to) the primary with the danger variant; acknowledgment dialog = one button.
- **Destructive escalation across a flow:** step 1 = medium-emphasis danger trigger; step 2 = confirmation dialog naming exactly what will be lost, with primary danger. Never destroy in one step; never use danger for reversible actions.

### 4.5 Cardinality rules

Numeric limits stated with digits, explicit scope, and the documented exception **in the same block**:

```markdown
Use {N} {element} per {scope: screen / panel / group / view}.
Exception: {precise context} → {adjusted rule}.
If you exceed the limit: use {alternative component} instead.
```

Typical corpus-derived limits (verify per system): one primary action per screen (one per visible panel in multipanel tools); 2–3 buttons per group, more → menu button; one action per actionable notification; one unprompted overlay at a time; minimum 2 tabs; ≥ 2 options for a dropdown, fewer → radio group; ≤ 2 fields per form row on narrow viewports.

### 4.6 Thresholds (component switching)

The sentence must contain all three elements: **threshold + source component + destination component**. "If there are more than {N} {elements}, replace {component} with {alternative}." Thresholds are concrete numbers, never "few/many".

### 4.7 Decision trees

Reference systems encode trees implicitly in conditional sentences; this standard makes them **explicit**. Publish each tree as a "Which component do I need?" section on the **pattern page** (action routing, messaging/feedback routing, option selection, data display); each leaf links to a component page. Each component page reproduces only **its local branch** as When to use / When not to use. The two representations must stay synchronized.

### 4.8 Supporting patterns

- **Platform conditionals:** declare platform scope in the component definition, not buried; every "only on X" carries "on Y use {alternative}"; safety exclusions (e.g., never while driving) are absolute prohibitions, separate from recommendations.
- **Semantic state → style mapping with inverse rule:** map status to color once (info/success/warning/error) and protect it in both directions ("do not apply danger styling to non-destructive actions").
- **Variant × state availability matrices:** when a combination is forbidden, explain the semantic reason, not just the absence.
- **Behavior substitution anti-patterns:** when the alternative is a behavior, not a component (avoid disabled buttons → keep enabled + inline error; if disabled is unavoidable, explain why visibly).
- **Size coupling:** size tables include a pairing column ("used alongside…") so size becomes a derived decision, not taste.
- **Minority-marking conditional:** "If most {elements} are {A}, mark only the {B}; if most are {B}, mark only the {A}."
- **System-wide axes:** define 2–3 transversal axes once (productive/expressive, dense/comfortable, web/mobile) and reference them by name; pages never invent their own context criterion.

---

## 5. Do/Don't conventions

Textual Do/Don't pairs (no images required) are first-class normative content. Derived from the caption + alt-text model of both reference systems.

### 5.1 Pair geometries (never force symmetry)

| Geometry | When |
|---|---|
| **Mirror pair 1:1** (dominant) | The rule has one canonical correct form and one obvious violation of the **same scene** |
| **1 Do : N Don'ts** | One correct form is violated in several distinct ways (include the subtle violation, not just the obvious one) |
| **Orphan Don't** | The fix is a different component; the "Do" lives on that component's page. The caption must name the alternative. Never invent an artificial Do to complete the pair. |
| **Caution** (third level) | Gray zones requiring judgment, not prohibition: `Evaluate whether {condition}; if {criterion}, {alternative}.` |

### 5.2 The single-variable mirror rule

Do and Don't in a pair describe **the same screen with exactly one factor inverted** (same actions, but one primary vs several). If Do and Don't show different scenarios, the reader cannot infer what changed — editorial defect.

### 5.3 Anchoring

Pairs never float in a generic "Dos and Don'ts" gallery. Each pair hangs under a heading that names the rule's topic, preceded by 1–3 sentences stating the rule in the abstract:

```
### {Rule topic}
{Prose: the rule in general form + reason}
[Do]
[Don't]
```

### 5.4 Anatomy of a textual item

```
**{Verdict}** — Do | Don't | Caution
*Scene:*  concrete UI description, 1–2 sentences (max ~35 words), as if narrating a screenshot
*Rule:*   one normative sentence: imperative + (reason | alternative)
```

The scene must include: the **component and its variant**, the **literal UI text in quotes** ("Save", "Delete account"), the **position** ("pinned to the bottom", "below the field"), the **quantity** ("a single", "two side by side"), and the **relevant visual treatment**. It must exclude: pixel values, token names, hex codes, and anything irrelevant to the rule.

### 5.5 Caption grammar

- **Do:** leading imperative verb; one sentence; optional closing benefit clause ("…to highlight the action the user will most likely take").
- **Don't:** "Don't / Do not / Avoid" + the error named with bug-report precision (never "don't do this wrong"); optional close = reason or alternative. Alternative is **mandatory** for orphan Don'ts and the "wrong component" archetype.
- Fixed lexicon: **Don't** = prohibited; **Avoid** = strongly discouraged; **Caution** = judgment call.
- The Don't reformulates; it never mechanically negates the Do word for word, but shares the same noun/axis.

### 5.6 When a rule deserves a pair

Heuristic: a rule gets a scenic pair if a reviewer could verify it by **looking at a static screenshot for 3 seconds**. Gets a pair: hierarchy/emphasis, element counts, placement/alignment, content integrity (truncation, placeholder misuse), semantic severity, recognizable wrong-component usage. Stays in text/table: pixel specs, timings, comparison logic, microcopy formulas, conditional logic, keyboard/focus behavior.

### 5.7 Anti-pattern archetype checklist (generative)

For any new component, walk these eight archetypes and ask "how would this manifest here?":

1. Hierarchy duplication (multiple max-emphasis elements competing)
2. Wrong component for the job (most frequent; caption always names the right one)
3. Information loss (essential content that disappears or truncates)
4. Mismatched severity (danger styling on non-destructive actions)
5. Overload/noise (multiple simultaneous instances of something singular)
6. Breaking accessibility-bearing styles (removing provided error styling; unexplained disabled)
7. Layout/grid violation (content clipped, elements in gutters)
8. Unconventional affordance (non-standard icon for a universal action)

No quota of pairs per page: high-visual-decision components concentrate 4–6 pairs; restricted-use components concentrate orphan Don'ts; pure data/feedback components may have none and resolve everything with tables and lists.

---

## 6. Machine-readable usage rules

Every deterministic constraint in a usage page must also be serialized so a builder/validator agent can apply it without human judgment.

> **Authoring syntax versus emitted contract.** This section is the authoring standard, and the playbooks' `## Machine rules` sections use it. The `usage.yml` contract that the workflow emits is a projection of it, not the same syntax: `accessibility` becomes `a11y`, `state-behavior` becomes `state` or `interaction`, ids become kebab-case with the standard's id kept in `source_rule`, and `selector` and `constraint` become strings. The projection table is in `schemas/usage-contract.schema.yml`.

### 6.1 rule_type taxonomy

| `type` | Definition | Statically checkable |
|---|---|---|
| `cardinality` | Min/max/exact instance count within a scope | Yes (UI-tree count) |
| `composition` | Required or forbidden sub-elements in the anatomy | Yes (node presence) |
| `pairing` | Mandatory co-occurrence between props, variants, or neighbors | Yes |
| `content` | Microcopy constraints: pattern, case, length, punctuation, order | Yes (regex, counters) |
| `placement` | Position/alignment conditioned by container or context | Yes (static layout) |
| `threshold` | Numeric threshold triggering a component or layout switch | Yes |
| `state-behavior` | Focus, state cycles, timing, scrolling, dismissal | Partial (static + runtime) |
| `accessibility` | Accessible name, target size, keyboard, untouchable validation styles | Yes |
| `platform-context` | Restriction by platform, breakpoint, or usage environment | Yes (target metadata) |
| `substitution` | Anti-pattern with mandatory alternative component | Partial (requires intent classification) |
| `dimension` (auxiliary) | Pure numeric specs (heights, paddings); separate for direct autofix | Yes |

### 6.2 Canonical YAML syntax

```yaml
- id: CARD-BTN-001            # <TYPE>-<COMPONENT>-<NNN>, stable and immutable
  type: cardinality           # one of the taxonomy types
  title: "Single primary button per screen"
  selector:                   # WHICH nodes the rule evaluates
    component: button
    variant: primary          # optional
    props: { size: small }    # optional property matchers
    context:                  # optional environment conditions
      scope: screen           # screen | dialog | form | group | container | app
      platform: [web, mobile]
      breakpoint: { max: 599 }
  constraint:                 # WHAT must hold (operator DSL, 6.3)
    op: max_count
    value: 1
  exceptions:
    - "multipanel web tools: one primary per visible panel"
  alternatives: []            # substitution only: components to use instead
  rationale: "Preserves a single action hierarchy; multiple primaries dilute emphasis."
  severity: error             # error | warning | info (6.4)
  evidence: recommended       # evidence level per section 7
  source_label: "reference systems A+B (convergent)"
  autofix: "demote extra primaries to secondary"   # optional mechanical remediation
  tags: [hierarchy, action]
```

### 6.3 Operator vocabulary (`constraint.op`)

`max_count` / `min_count` / `exact_count` (cardinality) · `requires` / `forbids` (element, prop, pattern, usage, companion) · `pairs` (map of origin→destination values) · `equals` / `one_of` · `matches` (regex or formula like `"{verb} {noun}"`) · `case` (sentence/title/upper) · `max_length` / `max_lines` / `max_words` / `min_words` · `order` (alphabetical or sequence) · `position` (region, offset) · `align` · `switch_to` (component, when-expression) · `focus` (target, trap) · `cycle` (states) · `within` (min/max + unit) · `expr` (free evaluable expression — escape hatch, last resort only).

### 6.4 Severity mapping (from the source lexicon)

| Severity | Lexical signal in the prose | Effect on the building agent |
|---|---|---|
| `error` | always / never / only / must, hard quantifiers, accessibility norms | Blocks generation; demands autofix or redesign |
| `warning` | avoid / should / prefer / be mindful / sparingly | Allowed with a recorded justification |
| `info` | commonly / recommended / consider, stylistic preference | Suggestion; never blocks |

### 6.5 Generic examples per type

```yaml
# composition
- id: COMP-EMPTY-001
  type: composition
  selector: { component: empty-state }
  constraint: { op: requires, element: [heading, paragraph] }   # illustration/action optional
  rationale: "A heading and explanation are the minimum for the user to understand the absence."
  severity: error

# content
- id: CONT-BTN-001
  type: content
  selector: { component: button, props: { slot: label } }
  constraint: { op: matches, formula: "{verb} {noun}", case: sentence, max_words: 3 }
  rationale: "The label announces exactly what will happen on press."
  severity: warning

# threshold + switch
- id: THR-GROUP-001
  type: threshold
  selector: { component: button-group }
  constraint: { op: switch_to, component: menu-button, when: { actions_count: ">3" } }
  rationale: "More than three exposed actions overload scanning."
  severity: error

# substitution (planning pre-check, evaluated before building)
- id: SUBST-BTN-001
  type: substitution
  selector: { component: button, context: { intent: navigation } }
  constraint: { op: forbids, usage: "navigating to a destination" }
  alternatives: [link]
  rationale: "Buttons execute; links navigate. Labels follow suit (verb vs destination)."
  severity: error

# state-behavior
- id: BEH-DLG-001
  type: state-behavior
  selector: { component: dialog, context: { event: open } }
  constraint: { op: focus, target: first-input-accepting-element, trap: true, until: close }
  rationale: "Keyboard users must not tab out of an open dialog."
  severity: error
```

### 6.6 Mining heuristics (prose → rules)

1. Hard lexical signals (always/never/only/must, any numeric quantifier) → `severity: error`.
2. Soft signals (avoid/should/prefer/be mindful/consider) → `warning`/`info`.
3. **Every Do/Don't pair = exactly one rule.** Do defines the `requires`/correct value; Don't defines the `forbids`. If the Don't names an alternative component, type is `substitution` with `alternatives` populated.
4. Every two-column "X → use for Y" table is a `pairing`/`substitution` rule ready for `op: pairs`.
5. Every number with a unit (px, s, lines, words, child count) is a `threshold`, `dimension`, or `cardinality`; never leave it in prose only.
6. Comparison matrices are state machines: serialize each cell as a verifiable assertion.
7. "When not to use" sections produce the highest-value rules for a generator (they prevent the wrong component before anything is built).
8. Rule acceptance: atomic (one assertion — split on "and"), resolvable selector, deterministic constraint (`op: expr` last resort), exceptions in `exceptions` (never implicit in rationale), provenance recorded, autofix when mechanically obvious, no literal source text.

Publish the catalog as a versioned artifact: one YAML per component plus one cross-cutting YAML (action hierarchy, microcopy, accessibility). Validate with two passes: static (~80% of rules) and runtime/interaction (focus, timed dismissal, sort cycles).

---

## 7. Evidence levels for usage claims

Usage-layer claims follow the project evidence model (`config/evidence-model.yml`). Every claim carries the required fields: `claim`, `evidence_level`, `source_label`, `confidence`.

### 7.1 Mapping for this standard

| Claim situation | `evidence_level` | `source_label` | `confidence` | Note |
|---|---|---|---|---|
| Rule observed directly in the target DS being documented | `observed` | the DS source | high | Publishable without note |
| Rule deduced from multiple observed facts in the target DS | `inferred` | the DS sources combined | medium | Requires note |
| Rule converged in **both** reference systems, applied to a new DS | `recommended` | "pattern-derived (reference systems A+B)" | medium | Requires note: "recommended — pattern-derived" |
| Rule present in only **one** reference system, applied to a new DS | `recommended` | "pattern-derived (single reference system)" | low | Requires note; flag for editorial review |
| Rule depending on **product intent** (which action is primary, what counts as destructive, platform scope of the product) | `needs_validation` | "design owner decision" | low–medium | Publishable with note; must be confirmed by the design owner |
| Runtime/interaction behavior not verified (focus trap, timing, screen reader) | `needs_validation` | "requires runtime/accessibility validation" | low | Same treatment as `accessibility_behavior` claims |
| Expected usage information not found anywhere | `missing` | — | — | Not publishable; emit a gap report instead |

### 7.2 Rules of application

- `usage_guidance` claims have a minimum level of `inferred`: a writer agent may not publish usage guidance below that bar unless explicitly marked `recommended` with its pattern-derived note, or `needs_validation` with its owner note.
- **Pattern-derived guidance is never silently presented as observed fact.** The note travels with the claim into the published page (footnote or metadata block, per page template).
- Where the two reference systems **diverge** (e.g., initial focus target, label alignment in wide buttons), the standard does not pick silently: serialize both options as a **system token / project decision**, mark the claim `needs_validation`, and record the divergence.
- Serialized rules (section 6) carry the same fields: `evidence` and `source_label` are mandatory in the YAML; `error`-severity rules derived only from patterns must be downgraded to `warning` until the target DS confirms them (`observed` or owner sign-off).

---

## 8. Quality bar

Auditable checklist. Every item is binary and verifiable by an auditor without interpretation. A usage page ships only when all applicable items pass.

**Structure**
1. Definition is ≤ 2 sentences; first sentence defines, second states the user outcome.
2. Sections appear in the canonical order of the master table (2.1); no section is empty or padded.
3. Anatomy marks every part (required)/(optional) and list numbers match annotations.
4. Variants with ≥ 3 homogeneous items are in a table with functional headers; no table has < 3 rows.
5. Related components is an annotated list (neighbor + routing criterion) covering every redirect mentioned in the body.

**Normative writing**
6. Every rule is imperative, ≤ 25 words, with no explicit "you"; end users appear in third person.
7. Every "do not / never" of firm grade names the alternative component or behavior.
8. The strength grade (never / do not / avoid / use / sparingly / consider / can) matches the real consequence severity.
9. Every restrictive rule carries exactly one user-outcome reason, placed after the rule; no aesthetic justifications anywhere.
10. Exceptions are labeled `Exception:` adjacent to their rule, never embedded or on another page.
11. Microcopy guidance states verb+noun, sentence case, no trailing period in titles, no trailing colon in labels.

**Decision frameworks**
12. Every cardinality/threshold is a digit with explicit scope ("per screen", "per group") and its escape component.
13. The nearest confusable component has an X-vs-Y table with Purpose/Labels/Context rows (max 4 rows).
14. Confusable state pairs use a Yes/No matrix of QA-checkable capabilities.
15. Every platform restriction declares the alternative on the other platform.
16. Semantic color/severity mappings include the inverse rule ("do not use {style} for {look-alike cases}").
17. The page's When (not) to use matches the published decision tree branch on the pattern page.

**Do/Don't pairs**
18. Every pair hangs under a heading naming the rule, preceded by 1–3 sentences of context.
19. Each Don't differs from its Do in exactly one variable; orphan Don'ts name the alternative; no artificial Dos.
20. Scenes include component, quoted literal UI text, position, and quantity; no px/hex/token values.
21. Captions are normative (they order, not describe), one sentence each.
22. Every rule verifiable in a 3-second static look has a pair; rules requiring measurement or interaction are in text/tables instead.
23. The eight anti-pattern archetypes (5.7) were walked for the component; absences are justified.

**Machine-readable layer**
24. Every deterministic constraint in the prose has a serialized rule (id, type, selector, constraint, rationale, severity); every number with a unit is serialized.
25. Rule ids are stable; severity matches the source lexicon mapping (6.4); `op: expr` appears only where no operator fits.
26. Every Do/Don't pair maps to exactly one serialized rule and vice versa for visual-deterministic rules.

**Evidence**
27. Every claim carries `claim`, `evidence_level`, `source_label`, `confidence`.
28. No usage claim is below `inferred` without a `recommended — pattern-derived` or `needs_validation` note.
29. Product-intent decisions (primary action, destructive semantics, platform scope) are marked `needs_validation` with "design owner decision".
30. Divergences between reference patterns are recorded as project decisions, never silently resolved.
