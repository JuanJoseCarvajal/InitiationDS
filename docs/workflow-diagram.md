# Workflow diagram

Visual map of the documentation workflow. Nodes marked `*` belong to the usage layer. The step numbers in diagram B match the numbered flow in [workflow.md](workflow.md#flujo-para-componentes).

## A. Training layer (offline, one-time per corpus update)

Distills anonymized usage patterns from reference corpora into internal
training artifacts. The corpora are never cited downstream.

```
   reference corpus A ┐
                      ├─►  pattern readers ──►  cross-cutting analyses
   reference corpus B ┘    (per archetype +     (taxonomy, voice,
                            per dimension)        decision, do/don't,
                                │                 machine-actionability)
                                │                         │
                                │                         ▼
                                │              * training/usage-layer-patterns.md
                                │                (writing standard + machine-rule syntax)
                                ▼
                  * training/usage-playbooks/<archetype>.md   (10 archetypes)
                  * training/usage-playbooks/archetype-map.yml (component → archetype, else "general")
```

These feed the `code-plus-patterns` and `contract-plus-patterns` profiles as the
only source of record for usage guidance.

## B. Per-component workflow (ds-doc-orchestrator)

One `ds-doc-orchestrator` subagent runs this flow for one component, and each
specialist step runs `inline` in its context. With the orchestrator in the main
session, or in a runtime that allows nested agents, the same steps run
`dispatched`.

```
                    request: { doc_type, name, sources, config.profile, language }
                                                   │
                                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ DISCOVERY AND CLASSIFICATION                                                                     │
  │                                                                                                  │
  │  1  discovery-agent                      inventory entry + evidence                              │
  │  2  figma-variable-doc-extractor-agent   variables, modes, aliases, bindings                     │
  │                                          (only with a design source: live Figma or snapshot)     │
  │  3  component-taxonomy-agent *           category + archetype (map, else "general")              │
  └──────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ AUTHORING      U = usage layer (reads the standard + the playbook)      T = technical layer      │
  │                                                                                                  │
  │  4  usage-guidelines-agent *      U   overview, when to use, when not to use                     │
  │  5  usage-decision-agent *        U   comparisons, variant selection, cardinality, decision tree │
  │  6  anatomy-structure-agent       T   parts, structure, layout                                   │
  │  7  variants-states-agent         T   variants, sizes, states, forbidden combinations            │
  │  8  content-guidelines-agent *    U   label formulas, casing, i18n, forbidden copy               │
  │  9  style-tokens-agent            T   Element | Property | State | Token tables                  │
  │ 10  code-api-agent                T   package, imports, props, events, slots (extracted JSON)    │
  │ 11  accessibility-agent           T   keyboard, focus, screen reader, ARIA                       │
  │ 12  examples-agent *              U   at least 3 Do/Don't pairs + rationale                      │
  │ 13  related-components-agent *    U   choose-between map                                         │
  └──────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ MACHINE CONTRACT AND VISUAL SPEC                                                                 │
  │                                                                                                  │
  │ 14  machine-usage-agent *   projects the approved usage layer to usage.yml                       │
  │                             (schemas/usage-contract.schema.yml)                                  │
  │ 15  visual-spec-agent       diagrams, state and variant matrices, capture requirements           │
  └──────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ REVIEW                                                                                           │
  │                                                                                                  │
  │ 16  editorial-review-agent *    voice, graded strength, re-projection flags                      │
  │     the orchestrator assembles the draft in <output_dir>/.staging/components/<kebab>/            │
  │     (index.md, and usage.yml when the profile declares it)                                       │
  │ 17  consistency-audit-agent *   runs the deterministic validator on the staged draft, then       │
  │                                 audits schema, gates and contract integrity                      │
  │                                 (incl. code_package_unverified)                                  │
  │                                                                                                  │
  │        node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab>           │
  │                                         [--cache <cache_dir>]                                    │
  │        exit code != 0 when there are blockers; the agent reports the output as is                │
  └──────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
                             quality gates of the active profile
                             (code-only | code-plus-patterns | contract-plus-patterns)
                             hard blockers? ──► staging stays for review, status blocked
                                                   │ pass
                                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ PUBLISH                                                                                          │
  │                                                                                                  │
  │ 18  publishing-agent *   only if the gate passed: writes the files below, deletes the staging    │
  │                          folder; publishes the repo-level guide as written                       │
  └──────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
                     components/<kebab>/index.md    (human: technical + usage)
                     components/<kebab>/usage.yml   (machine: AI UI builders)
                     gate failed: .staging/components/<kebab>/ stays, nothing is published
```

## C. Batch orchestration (main session, /ds-batch)

The main session follows `agents/ds-doc-batch-orchestrator.md`. There is one
level of subagents.

```
  main session (/ds-batch)
    ├── ds-doc-orchestrator subagent x N    one per component, specialist steps inline
    └── global agents, one subagent each    related, agents-guide, repo-wide audit, index
```

```
  Phase 0  deterministic pre-pass (no LLM; does not run under contract-plus-patterns)
           extract-code.mjs ─► .cache/extracted/<Name>.json   (authoritative API + package)
           build-inventory.mjs ─► .cache/inventory.yml         (+ source_hash)
                                        │
  Phase 1  per-component fan-out (concurrency=4), one ds-doc-orchestrator subagent each
           for each component:  ── B (per-component workflow, steps inline) ──►  index.md + usage.yml
                                   draft in .staging/ ─► validator ─► publish only if the gate passes
           skip unless source_hash, standard hash or playbook hash changed
                                        │
  Phase 2  global passes (sequential, each one a subagent of the main session)
           1. related-components (global)   reciprocity; sync usage.yml alternatives
         * 2. machine-usage (agents-guide)  writes _meta/agents-guide.md
           3. consistency-audit (repo-wide) runs validate-output.mjs on <output_dir>; writes _meta/audit.yml
           4. publishing (index)            _meta/index.md (links usage.yml; publishes the guide as written)
                                        │
  Phase 3  finalize
           _meta/run-manifest.yml   (status, source_hash, standard_hash, playbook_hash, rule counts, confidence)
```

## D. Output tree

```
  output/
    components/
      <kebab-name>/
        index.md            human-readable: technical layer + usage layer
*       usage.yml           machine-readable usage contract (AI UI builders)
    _meta/
      index.md              navigation, links every usage.yml
*     agents-guide.md       written by machine-usage-agent: how AI agents consume the contracts
      audit.yml             repo-wide audit incl. contract integrity and the validate-output.mjs result
      run-manifest.yml      idempotency + run summary
    .staging/               drafts under audit; a component that failed its gate keeps its draft here
      components/<kebab>/
```

## Two consumers, two artifacts

```
                 ┌───────────────────────────┐
   index.md ───► │  Humans (designers, devs) │   decisions, Do/Don't, rationale
                 └───────────────────────────┘
                 ┌───────────────────────────┐
   usage.yml ──► │  AI agents building UI     │   deterministic rules, selection,
   agents-guide  └───────────────────────────┘   props guidance, composition
```
