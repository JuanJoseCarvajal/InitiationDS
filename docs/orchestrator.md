# Orquestador de documentación DS

## Objetivo

Coordinar agentes especialistas para producir documentación consistente de componentes y foundations sin inventar información no evidenciada.

## Entrada mínima

```yaml
request:
  doc_type: component | foundation | auto
  name: string
  language: en | es                      # idioma del texto generado, por defecto en
  sources:
    design:
      - label: string
        type: figma | snapshot | file | screenshot | other
        locator: string                  # figma lee en vivo con el Figma MCP; snapshot apunta a un JSON exportado de variables o inventario
    code:
      - label: string
        type: repo | package | storybook | extracted-json | other
        locator: string                  # extracted-json apunta a .cache/extracted/<Componente>.json
    existing_docs:
      - label: string
        locator: string
    tokens:
      - label: string
        locator: string
    contract:                            # solo contract-plus-patterns: el contrato aprobado del componente
      - label: string
        type: contract
        locator: string                  # YAML o Markdown aprobado, con paquete opcional, props, variantes y estados
    decisions:                           # decisiones aprobadas del equipo
      - label: string
        type: decision
        locator: string
    usage_training:                      # estándar, mapa de arquetipos y playbooks de la capa de uso
      - label: string
        locator: string
    pending:                             # lo que se sabe que falta; cada ítem sale como needs_validation
      - string
  output:
    format: markdown | mdx | json
    path: string
    sidecar: string                      # un archivo junto a index.md, por ejemplo usage.yml
    sidecars:                            # forma en lista cuando el profile declara más de uno
      - string
  config:
    glossary_path: config/glossary.yml
    quality_gates_path: config/quality-gates.yml
    profile: code-only | code-plus-patterns | contract-plus-patterns
    cache_dir: string                    # carpeta que contiene extracted/, por defecto .cache
  run:                                   # solo en corridas de actualización
    number: integer
    previous_run: integer | null
    changes_from_previous:
      added: [string]
      rewritten: [string]
      retired: [string]
  componentInventory:                    # solo en batch: la entrada que armó el pre-pass para este componente
    - name: string
      kebab_name: string
      category_guess: string
      package:
        name: string
        version: string
        manifest: string
      source_evidence:
        - label: string
          type: string
          locator: string
          source_type: string
      stories: []
      figma_nodes: []
      source_files: [string]
      token_refs: []
      confidence: high | medium | low
      source_hash: string
      extraction_status: ok | no-component | failed
      extraction_error: string | null
```

Además de los campos básicos, el batch usa los siguientes.

| Campo | Qué hace |
|---|---|
| `language` | Fija el idioma del texto generado. Acepta `en` o `es` y, si falta, vale `en`. Las etiquetas de evidencia, las claves del schema y los ids de reglas siguen en inglés. |
| `sources.design[].type` | `figma` lee la fuente en vivo con el Figma MCP. `snapshot` lee un JSON exportado de variables o de inventario. |
| `sources.code[].type: extracted-json` | Apunta al JSON que produjo el pre-pass. Es la fuente autoritativa de `code.api` y `code-api-agent` no vuelve a leer el código. |
| `sources.usage_training` | Lista el estándar `training/usage-layer-patterns.md`, el mapa de arquetipos y la carpeta de playbooks que leen los agentes de la capa de uso. Los profiles `code-plus-patterns` y `contract-plus-patterns` lo necesitan. |
| `sources.contract` | Lista de `{label, type: contract, locator}`. Es la fuente técnica bajo `contract-plus-patterns`. El contrato es un archivo YAML o Markdown aprobado que declara props, variantes y estados, y opcionalmente el paquete. Es la fuente autoritativa de `code.api` y del paquete, y cuenta como `observed`. |
| `sources.decisions` | Lista de `{label, type: decision, locator}`. Son decisiones aprobadas del equipo, por ejemplo cuándo usar una variante o qué componente reemplaza a otro. Cuentan como `observed` y ganan sobre el código en un conflicto (ver [Resolución de conflictos](#resolución-de-conflictos)). |
| `sources.pending` | Declara lo que ya se sabe que falta. Cada ítem sale en el doc como `needs_validation` y nunca como dato confirmado. |
| `output.sidecar` y `output.sidecars` | Rutas de los archivos que se escriben junto a `index.md`. El batch pasa `sidecar: output/components/<kebab-name>/usage.yml`. |
| `config.profile` | Selecciona el profile de quality gates. Ver [Profiles](#profiles). |
| `config.cache_dir` | Carpeta que contiene `extracted/`. Es el valor de `--cache` del validador. El batch lo pasa desde el `cache_dir` de su config. Bajo `contract-plus-patterns` no hay `extracted/` y no se pasa `--cache`. |
| `run` | Marca una corrida de actualización. Ver [Corrida de actualización](#corrida-de-actualización). |
| `componentInventory` | Entrega al `discovery-agent` la entrada del inventory ya armada. El agente la devuelve sin cambios y no vuelve a recorrer el sistema de archivos ni a clasificar el componente (ver su modo batch en [discovery-agent.md](../agents/discovery-agent.md)). |

### Ejemplo bajo `contract-plus-patterns`

Un design system sin código de producto entrega el contrato aprobado en `sources.contract`. Este request documenta un Tooltip desde un contrato, una decisión del equipo y un snapshot de variables de diseño. Los archivos de `locator` son del design system, no de este repo.

```yaml
request:
  doc_type: component
  name: Tooltip
  language: en
  sources:
    contract:
      - label: tooltip-contract
        type: contract
        locator: contracts/tooltip.yml
    decisions:
      - label: overlay-decisions
        type: decision
        locator: decisions/overlays.md
    design:
      - label: variables-snapshot
        type: snapshot
        locator: design/variables.json
    usage_training:
      - label: usage-standard
        locator: training/usage-layer-patterns.md
      - label: archetype-map
        locator: training/usage-playbooks/archetype-map.yml
      - label: playbooks
        locator: training/usage-playbooks/
  output:
    format: markdown
    path: output/components/tooltip/index.md
    sidecar: output/components/tooltip/usage.yml
  config:
    glossary_path: config/glossary.yml
    quality_gates_path: config/quality-gates.yml
    profile: contract-plus-patterns
```

El workflow no impone un schema al contrato. El paquete sale del paquete que el contrato declara. Si no declara ninguno, se publica como `needs_validation` y nunca se infiere. Lo que el contrato no declara sale como `missing` o `needs_validation`.

## Regla de evidencia

Cada agente debe etiquetar sus afirmaciones como:

- `observed`: visto directamente en fuente.
- `inferred`: deducido de varias fuentes.
- `recommended`: recomendado por patrones del workflow.
- `missing`: información necesaria no encontrada.
- `needs_validation`: requiere prueba manual o runtime.

Un contrato de componente o una decisión del equipo aprobados cuentan como `observed`.

En la capa técnica no se publican afirmaciones críticas sin `observed` o `needs_validation`. La capa de uso también admite `recommended` cuando la guía sale de los playbooks. En ese caso se publica marcada como `pattern-derived`, y sube a `inferred` si el código la confirma.

### Etiqueta en línea

En `index.md`, cada afirmación con nivel de evidencia lleva al final una etiqueta `[level · source]`. `level` es uno de los cinco niveles de arriba y `source` nombra la fuente de la afirmación, por ejemplo `[observed · code]`. `scripts/validate-output.mjs` valida estas etiquetas.

## Flujo auto

1. Ejecutar `discovery-agent`.
2. Si la unidad tiene variantes, props, estados o anatomía de UI, clasificar como `component`.
3. Si la unidad regula tokens, escalas, lenguaje, estilos, reglas o principios transversales, clasificar como `foundation`.
4. Si hay mezcla, producir dos docs o marcar `unresolved_questions`.

## Flujo component

```text
discovery-agent
figma-variable-doc-extractor-agent
component-taxonomy-agent
usage-guidelines-agent
usage-decision-agent
anatomy-structure-agent
variants-states-agent
content-guidelines-agent
style-tokens-agent
code-api-agent
accessibility-agent
examples-agent
related-components-agent
machine-usage-agent
visual-spec-agent
editorial-review-agent
consistency-audit-agent
publishing-agent
```

`figma-variable-doc-extractor-agent` corre cuando hay una fuente de diseño, ya sea en vivo o un `snapshot`.

Los agentes de capa de uso (`usage-guidelines-agent`, `usage-decision-agent`, `content-guidelines-agent`, `examples-agent`, `related-components-agent`) leen los artefactos internos de entrenamiento: `training/usage-layer-patterns.md` (estándar de redacción) y `training/usage-playbooks/` (playbooks por arquetipo y `archetype-map.yml`). `machine-usage-agent` proyecta el resultado aprobado a `usage.yml` según `schemas/usage-contract.schema.yml`.

`consistency-audit-agent` ejecuta `scripts/validate-output.mjs` y reporta su salida. No informa los gates por su cuenta.

### Borrador, auditoría y publicación

La auditoría lee archivos, así que el borrador tiene que existir en disco antes de auditarse. Por eso `consistency-audit-agent` corre antes que `publishing-agent` y sobre un borrador, no sobre la salida final. El orden por componente es este.

1. El orquestador ensambla el borrador en `<output_dir>/.staging/components/<kebab>/`. Contiene `index.md` y, si el profile lo declara, `usage.yml`. Antes borra el staging anterior de ese componente.
2. `consistency-audit-agent` ejecuta `node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab> [--cache <cache_dir>]` y reporta su salida.
3. Si el gate pasa, `publishing-agent` escribe los archivos finales en `<output_dir>/components/<kebab>/` y borra el staging.
4. Si no pasa, el staging queda para revisión, no se escribe nada en la carpeta final y el componente sale `blocked`.

`<output_dir>` es el `output_dir` de la config del batch. En una corrida de un solo componente es la carpeta que contiene `components/<kebab>/` en `output.path`. `<cache_dir>` es `config.cache_dir`. `--cache` solo se pasa cuando existe `<cache_dir>/extracted/`, es decir, no bajo `contract-plus-patterns`. El validador ignora las carpetas que empiezan con punto, así que `.staging/` no entra en la auditoría repo-wide, que corre el validador sobre `<output_dir>`. Una foundation sigue el mismo orden, con el borrador en `.staging/` bajo la ruta relativa que tendrá el doc final.

## Flujo foundation

```text
discovery-agent
figma-variable-doc-extractor-agent
foundation-taxonomy-agent
foundation-guidelines-agent
tokens-scales-assets-agent
code-api-agent
accessibility-agent
editorial-review-agent
consistency-audit-agent
publishing-agent
```

## Resolución de conflictos

Prioridad de fuentes, de mayor a menor:

1. Decisiones aprobadas del equipo y contrato aprobado de componente.
2. Código.
3. Figma.
4. Storybook.
5. Documentación existente.
6. Patrones de training.

Cuando dos fuentes de niveles distintos discrepan, gana la de mayor prioridad. El orquestador no elige en silencio. Registra el conflicto con `publish_blocker: false` y completa `resolution` y `resolved_by`.

Cuando dos fuentes del mismo nivel discrepan, o el orden no alcanza para decidir, el conflicto queda con `publish_blocker: true` hasta que alguien lo resuelva.

```yaml
conflict:
  field:
  source_a:
  source_b:
  suggested_resolution:
  publish_blocker: true | false
  resolution:                # obligatorio cuando publish_blocker es false
  resolved_by:               # quién decidió, por ejemplo una decisión aprobada o la regla de prioridad
```

Un conflicto con `publish_blocker: false` sin `resolution` es un error del orquestador.

## Salida del orquestador

```yaml
orchestrator_result:
  status: success | blocked | failed
  doc_type:
  output_path:
  agents_run:
    - name:
      status: passed | failed | skipped
      mode: dispatched | inline          # obligatorio
  evidence_summary:
    observed_count:
    inferred_count:
    recommended_count:
    missing_count:
    needs_validation_count:
  conflicts:
    - field:
      source_a:
      source_b:
      suggested_resolution:
      publish_blocker: true | false
      resolution:                        # obligatorio cuando publish_blocker es false
      resolved_by:
  quality:
    pass: boolean
    blockers:
      - string
    warnings:
      - string
```

`status` resume el resultado de la corrida:

- `success`: se publicó y `quality.pass` es `true`.
- `blocked`: no se publicó porque hay blockers, ya sea de quality gates o de un conflicto con `publish_blocker: true`.
- `failed`: un error de ejecución impidió terminar, por ejemplo un agente que no devolvió salida.

## Modos de ejecución

Cada entrada de `agents_run` declara cómo corrió el agente con el campo `mode`.

- `inline`: el orquestador hizo ese paso en su propia sesión. Lee `agents/<nombre>.md` y lo ejecuta en su propio contexto. Es el modo normal en Claude Code, donde el orquestador corre como el subagente `ds-doc-orchestrator`, sin la herramienta `Agent`. El workflow no depende de subagentes anidados, que no todos los runtimes permiten.
- `dispatched`: el agente corrió como subagente con contexto propio. Aplica cuando el orquestador corre en la sesión principal, por ejemplo una corrida de un solo componente donde le pides a la sesión principal que actúe como orquestador y siga `agents/ds-doc-orchestrator.md`, o en un runtime que permita agentes anidados.

El orquestador escribe `mode` en cada entrada. No hay valor por defecto, para que una lectura del resultado distinga siempre las dos situaciones.

### Qué cambia en la auditoría

En modo `dispatched`, `consistency-audit-agent` revisa con un contexto distinto del que redactó el contenido.

En modo `inline`, el mismo contexto que escribió revisaría su propio trabajo, así que la auditoría no puede ser autoinformada. El orquestador debe:

1. Ejecutar `node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab> [--cache <cache_dir>]` sobre el borrador.
2. Copiar la salida del script al reporte, sin resumirla ni reinterpretarla.
3. Pedir, si el runtime lo permite, una lectura con contexto limpio, por ejemplo una sesión nueva que reciba solo los archivos de salida. En un batch esa lectura es la auditoría repo-wide, que la sesión principal despacha como subagente propio en la Fase 2.

Un gate que solo aprobó la lectura del propio orquestador no cuenta como aprobado.

## Batch request

Para correr el workflow sobre todos los componentes de un repo de design system, usar el comando `/ds-batch`. El comando hace que la sesión principal corra la orquestación batch que describe `ds-doc-batch-orchestrator` y despache un subagente `ds-doc-orchestrator` por componente. El input es:

```yaml
batch_request:
  config_path: config/batch.config.yml    # ruta a la config del batch
  components_filter: []                   # opcional: subset de nombres
  force_regen: false                      # opcional: ignorar cache de hashes
```

La orquestación batch lee `batch.config.yml` para resolver `ds_repo_path`, `output_dir`, `profile`, `concurrency` y la ubicación del inventory generado por el pre-pass en `<cache_dir>/inventory.yml`. Para cada componente compone un bloque `request:` con la shape de [Entrada mínima](#entrada-mínima). Agrega una fuente `type: extracted-json` que apunta al JSON pre-parseado, las fuentes de `usage_training`, el `output.sidecar`, el `config.profile`, el `config.cache_dir` y la entrada `componentInventory` del componente. Cada subagente `ds-doc-orchestrator` corre sus pasos especialistas en modo `inline`.

Ver [ds-doc-batch-orchestrator.md](../agents/ds-doc-batch-orchestrator.md) para el contrato completo y [workflow.md](workflow.md) para el flujo de fases.

## Corrida de actualización

Una corrida de actualización regenera una doc que ya existe. El orquestador la recibe con el campo `run`:

```yaml
run:
  number: 2
  previous_run: 1
  changes_from_previous:
    added: []
    rewritten: []
    retired: []
```

`number` cuenta las corridas del componente. `previous_run` apunta a la anterior y vale `null` en la primera. `changes_from_previous` lista lo que se agregó, se reescribió y se retiró respecto de esa corrida, para que quien revisa vea qué cambió sin comparar archivos.

El batch regenera un componente cuando cambia alguna de estas tres cosas:

1. El `source_hash` del componente en el inventory.
2. El hash del estándar `training/usage-layer-patterns.md`.
3. El hash del playbook que le corresponde según `training/usage-playbooks/archetype-map.yml`.

Si no cambia ninguna, el componente queda `skipped-unchanged`. `force_regen: true` ignora la comparación y regenera todo. El manifiesto de la corrida (`output/_meta/run-manifest.yml`) guarda los tres hashes en la fila de cada componente, como `source_hash`, `standard_hash` y `playbook_hash`. Un componente cuyo arquetipo es `general` no tiene playbook, y su `playbook_hash` vale `null`.

## Profiles

El campo opcional `request.config.profile` selecciona overrides de quality gates. Los profiles se definen en `config/quality-gates.yml` bajo la key `profiles:`. El gate `code_package_unverified` aplica en todos los profiles que tienen código (ver [workflow.md](workflow.md#gate-de-paquete)).

- `code-plus-patterns` (default para batch cuando existen los artefactos de entrenamiento de uso, ver `config/profiles/code-plus-patterns.yml`): la capa de uso es obligatoria y se redacta a nivel `recommended (pattern-derived)` desde los playbooks. Exige el contrato `usage.yml` y los pares Do/Don't. Solo la intención de producto queda en `needs_validation`.
- `code-only` (fallback, ver `config/profiles/code-only.yml`): baja a warning los blockers que requieren contexto de diseño cuando la única fuente es código, y también los de la capa de uso que necesitan los playbooks. No emite `usage.yml`. El orquestador cae a este profile automáticamente si faltan los `required_training_inputs` de `code-plus-patterns`.
- `contract-plus-patterns` (ver `config/profiles/contract-plus-patterns.yml`): para design systems sin código de producto. La fuente técnica es un contrato de componente aprobado, que el request entrega en `sources.contract` (un archivo YAML o Markdown con props, variantes y estados, y el paquete cuando se conoce), más snapshots de diseño en `sources.design`. Las decisiones aprobadas del equipo van en `sources.decisions`. Hereda de `code-plus-patterns`, de modo que la capa de uso se redacta igual. El pre-pass de código no corre, así que `/ds-batch` no aplica y se usa `ds-doc-orchestrator` una vez por componente (ver el [ejemplo](#ejemplo-bajo-contract-plus-patterns)). Un contrato o una decisión aprobados cuentan como evidencia `observed`. Si faltan los artefactos de entrenamiento no cae a `code-only`. El orquestador devuelve `status: blocked`.
