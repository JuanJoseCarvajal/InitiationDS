# Workflow de agentes para documentación DS

## Principio

Usar delegación explícita. Un orquestador decide qué agentes corren, con contratos de entrada y salida claros. Evitar cadenas recursivas de subagentes. Cada agente debe producir evidencia, gaps y contenido listo para ensamblar.

Un agente corre en uno de dos modos. En `inline` lo ejecuta el orquestador en su propia sesión. Es el modo normal en Claude Code, donde cada componente lo documenta un subagente `ds-doc-orchestrator` que corre sus especialistas él mismo. En `dispatched` corre como subagente con contexto propio, y aplica cuando el orquestador corre en la sesión principal o en un runtime que permite agentes anidados. El modo cambia cómo se audita la salida. Ver [Modos de ejecución](orchestrator.md#modos-de-ejecución) en `orchestrator.md`.

## Tipologías

El workflow separa dos tipos de documentación:

- `component`: documenta una pieza reutilizable de UI, como Button, Tooltip o Data table.
- `foundation`: documenta un sistema transversal, como color, grid, spacing, typography, motion, iconography, accessibility o content.

Ver [documentation-typologies.md](documentation-typologies.md).

## Flujo para componentes

1. `discovery-agent`
   - Inventaria componentes, fuentes, tokens, stories y APIs.
   - Salida: `componentInventory`.

2. `figma-variable-doc-extractor-agent`
   - Extrae variables, modos, aliases, bindings, estilos legacy y valores hardcoded cuando hay fuente de diseño, ya sea Figma en vivo (Figma MCP) o un `snapshot` (JSON exportado de variables o de inventario).

3. `component-taxonomy-agent`
   - Clasifica componentes por categoría y por arquetipo.
   - Decide plantilla y secciones requeridas.
   - Si ningún arquetipo de `training/usage-playbooks/archetype-map.yml` encaja, el arquetipo es `general`. Nunca inventa una categoría o un arquetipo fuera de los enums.

4. `usage-guidelines-agent`
   - Redacta overview, when to use, when not to use, behavior general y related candidates.
   - Lee `training/usage-layer-patterns.md` y el playbook del arquetipo.

5. `usage-decision-agent`
   - Escribe la capa de decisión desde el playbook del arquetipo (`training/usage-playbooks/`). Incluye comparaciones contra alternativas reales del DS, criterios de selección de variantes mapeados a props reales, reglas de cardinalidad y énfasis, árbol de decisión y reglas de colocación.
   - Reconcilia el playbook contra la evidencia de código.

6. `anatomy-structure-agent`
   - Define partes, estructura, layout y assets visuales necesarios.

7. `variants-states-agent`
   - Extrae variantes, tamaños, estados y restricciones de combinación.

8. `content-guidelines-agent`
   - Define microcopy, casing, longitud, truncamiento e i18n según las fórmulas de contenido del playbook.

9. `style-tokens-agent`
   - Genera tablas `Element | Property | State | Token`.

10. `code-api-agent`
    - Extrae package, imports, ejemplos, props, events, slots y métodos.

11. `accessibility-agent`
    - Revisa teclado, foco, lector de pantalla, ARIA, contraste y matriz de pruebas.

12. `examples-agent`
    - Produce pares Do/Don't con rationale, casos reales y edge cases, según las convenciones del estándar de capa de uso.

13. `related-components-agent`
    - Crea guía de decisión entre componentes similares.

14. `machine-usage-agent`
    - Proyecta la capa de uso aprobada a `usage.yml` (contrato machine-readable para agentes de IA que construyen UI), validando contra `schemas/usage-contract.schema.yml`.
    - En el batch también escribe `_meta/agents-guide.md` durante la fase global (ver [Fase 2](#fase-2-global-passes-secuenciales)).

15. `visual-spec-agent`
    - Define diagramas, matrices visuales y capturas necesarias.

16. `editorial-review-agent`
    - Aplica tono, consistencia, headings y claridad normativa (fórmulas del estándar). Si cambia reglas en prosa, marca re-proyección del contrato.

17. `consistency-audit-agent`
    - Antes de este paso el orquestador ensambla el borrador del componente en `<output_dir>/.staging/components/<kebab>/` (`index.md` y, si el profile lo declara, `usage.yml`). El validador necesita archivos que leer, y los archivos finales todavía no existen.
    - Audita ese borrador contra el schema y los quality gates, incluida la integridad del contrato `usage.yml`.
    - Ejecuta `node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab> [--cache <cache_dir>]` y reporta su salida. Ver [Validación determinista](#validación-determinista).

18. `publishing-agent`
    - Corre solo si el gate del paso 17 pasó. Escribe los archivos finales en `<output_dir>/components/<kebab>/` y borra el staging. Con `format: markdown` son los archivos del borrador auditado, sin cambios. Con otro formato convierte ese borrador (MDX, JSON o CMS payload) sin agregar contenido.
    - Escribe el sidecar `usage.yml` junto a `index.md` cuando el profile lo declara.
    - Si el gate falló, el staging queda para revisión, no escribe nada en la carpeta final y el componente sale `blocked`.
    - En el batch publica `_meta/agents-guide.md` tal como lo escribió `machine-usage-agent`, sin modificarlo.

## Flujo para foundations

1. `discovery-agent`
   - Inventaria fuentes, tokens, paquetes, design kits, assets y documentación existente.

2. `figma-variable-doc-extractor-agent`
   - Extrae variables, modos, aliases, scopes, code syntax, estilos legacy y valores hardcoded cuando hay fuente de diseño, en vivo o `snapshot`.

3. `foundation-taxonomy-agent`
   - Clasifica la foundation con uno de los valores de `foundation_type` en `schemas/foundation-doc.schema.yml`: `overview`, `grid`, `color`, `iconography`, `motion`, `spacing`, `typography`, `accessibility`, `content`, `illustration`, `logos`, `elevation`, `border`, `radius`, `tokens` u `other`.

4. `foundation-guidelines-agent`
   - Redacta overview, principios, conceptos, reglas de uso, do/don'ts y gobernanza.

5. `tokens-scales-assets-agent`
   - Documenta escalas, tokens, themes, modes, assets, paquetes y librerías.

6. `code-api-agent`
   - Documenta packages, utilities, CSS variables, imports, snippets y setup.

7. `accessibility-agent`
   - Valida requisitos de accesibilidad cuando apliquen. En accessibility foundation, actúa como agente principal de standards y testing.

8. `editorial-review-agent`
   - Normaliza tono, estructura, terminología y claridad.

9. `consistency-audit-agent`
   - Valida contra `foundation-doc.schema.yml` el borrador que el orquestador ensambló en `<output_dir>/.staging/`, bajo la ruta relativa que tendrá el doc final.

10. `publishing-agent`
    - Si el gate pasó, escribe el doc final (Markdown, MDX, JSON o CMS payload) y borra el staging.

## Profiles

Un profile selecciona qué quality gates se relajan y qué fuentes técnicas se usan. Se declara en `config.profile` del request o en `profile` de `config/batch.config.yml`.

| Profile | Cuándo se usa | Fuente técnica | Pre-pass de código |
|---|---|---|---|
| `code-only` | Solo hay código de componentes. | Código | Corre |
| `code-plus-patterns` | Hay código y los artefactos de entrenamiento de uso. | Código | Corre |
| `contract-plus-patterns` | El design system no tiene código de producto. | Contrato de componente aprobado más snapshots de diseño | No corre |

- `code-only` baja a warning los blockers que requieren contexto de diseño o los playbooks y deja marcadores `needs_validation` donde falta ese contexto. No emite `usage.yml`. Es el fallback cuando faltan los artefactos de entrenamiento.
- `code-plus-patterns` hace obligatoria la capa de uso. Se redacta como `recommended (pattern-derived)` desde los playbooks, y exige el contrato `usage.yml` y los pares Do/Don't.
- `contract-plus-patterns` hereda de `code-plus-patterns`, de modo que la capa de uso se redacta igual. Su fuente técnica es un contrato de componente aprobado (un archivo YAML o Markdown con props, variantes y estados, y el paquete cuando se conoce) más snapshots de diseño. Un contrato o una decisión aprobados cuentan como evidencia `observed`. Si faltan los artefactos de entrenamiento no cae a `code-only`, porque no hay código. El orquestador devuelve `status: blocked` y nombra la entrada que falta.

Los detalles de cada profile están en [orchestrator.md](orchestrator.md#profiles) y en `config/profiles/`.

## Quality gates

Cada componente debe responder:

- Qué es.
- Qué problema resuelve.
- Cuándo usarlo.
- Cuándo no usarlo, qué alternativa usar y por qué (razón de usuario).
- Cómo decidir frente a componentes vecinos (comparaciones, cardinalidad, énfasis, árbol de decisión).
- Variantes, propósito y criterio de selección de cada valor.
- Anatomía.
- Reglas de contenido.
- Estados e interacciones.
- Pares Do/Don't con rationale (mínimo tres).
- Specs visuales tokenizadas.
- API de implementación.
- Accesibilidad.
- Componentes relacionados.
- Contrato machine-readable (`usage.yml`) válido para agentes de IA.
- Fuentes y nivel de confianza.

Cada foundation debe responder:

- Qué sistema o principio regula.
- Por qué existe.
- Cuáles son sus conceptos centrales.
- Cuáles son sus reglas de aplicación.
- Cuáles son sus escalas, tokens, modes, themes o assets.
- Cómo se aplica en herramientas de diseño.
- Cómo se implementa en código.
- Qué excepciones se permiten y cómo se gobiernan.
- Cómo se valida, incluyendo accesibilidad cuando aplique.
- Qué foundations o componentes dependen de ella.

### Gate de paquete

`code_package_unverified` es un blocker en todos los profiles que tienen código. Salta en cualquiera de estos dos casos:

- El paquete o el import que cita la sección `code` o el `usage.yml` no coincide con `package.name` del JSON extraído (`.cache/extracted/<Componente>.json`, campo `package`).
- Dos componentes con el mismo `package.manifest` citan paquetes distintos.

Si el JSON trae `package: null`, el doc debe citar el paquete como `needs_validation`.

Bajo `contract-plus-patterns` no hay JSON extraído. La referencia es el paquete que declara el contrato aprobado en `sources.contract`. El validador no tiene JSON contra el que comparar, así que `consistency-audit-agent` compara contra el contrato y lo dice en el reporte. Si el contrato no declara ninguno, el gate no compara y el paquete se publica como `needs_validation`. Nunca se infiere.

El gate existe porque en una corrida real de 71 componentes aparecieron 7 nombres de paquete distintos y la auditoría repo-wide dio Pass.

### Validación determinista

`scripts/validate-output.mjs` valida sin LLM cada `usage.yml` e `index.md` de la salida. Comprueba los enums del schema, la unicidad de los ids, las secciones requeridas, el front matter, las etiquetas de evidencia y el paquete contra el JSON extraído.

```bash
# por componente, sobre el borrador en staging
node scripts/validate-output.mjs --out <output_dir>/.staging/components/<kebab> [--cache <cache_dir>]

# repo-wide, sobre la salida publicada
node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]
```

`--cache` apunta a la carpeta que contiene `extracted/`. Se pasa solo cuando esa carpeta existe, así que no bajo `contract-plus-patterns`. El validador ignora las carpetas que empiezan con punto, de modo que la auditoría repo-wide no lee los borradores de `.staging/`.

El script sale con un código distinto de 0 cuando hay blockers. `consistency-audit-agent` lo ejecuta como primera acción y copia su salida tal cual en `audit.validator`, sin reinterpretarla ni informar esos gates por su cuenta. Un código de salida distinto de 0 deja `pass: false`. Si el script no puede correr, la auditoría agrega el blocker `validator_not_run` y no lo reemplaza con su propia lectura. En modo `inline` es la comprobación que reemplaza la autoauditoría. La auditoría repo-wide del batch corre en un subagente de la sesión principal, y es la lectura con contexto distinto del que redactó cada doc.

## Modos de ejecución

### Quién corre dónde

Hay una sola capa de subagentes. El workflow no depende de subagentes anidados, porque no todos los runtimes los permiten. Claude Code limita su profundidad, y un ajuste (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`) puede apagar el anidado.

| Quién | Dónde corre | Qué hace |
|---|---|---|
| La sesión principal | El comando `/ds-batch` | Corre la orquestación batch (spec `ds-doc-batch-orchestrator`): pre-pass, fan-out, Fase 2 y cierre. Despacha un subagente `ds-doc-orchestrator` por componente, hasta `concurrency` en paralelo. |
| Subagente `ds-doc-orchestrator` | Uno por componente | Corre los pasos especialistas en modo `inline`: lee cada `agents/<nombre>.md` y lo ejecuta en su propio contexto. |
| Agentes globales de la Fase 2 | Subagentes de la sesión principal | `related-components-agent`, `machine-usage-agent` (modo `agents-guide`), `consistency-audit-agent` (modo `repo-wide`) y `publishing-agent` (modo `index`). |

Para un solo componente hay dos caminos. Pedir a Claude Code que use el agente `ds-doc-orchestrator` lo corre como subagente, con los especialistas en `inline`. Pedir a la sesión principal que actúe como orquestador y siga `agents/ds-doc-orchestrator.md` despacha a los especialistas como subagentes (`dispatched`).

### MVP

Agrupa los agentes reales en 7 grupos. Con el orquestador en modo `dispatched`, cada grupo salvo Coordinación es un dispatch. En modo `inline` el orquestador recorre los mismos grupos él mismo, en el mismo orden. Cada grupo corre, en el orden del flujo para componentes, los agentes que lista la tabla. Los grupos no son agentes nuevos y ningún agente del flujo queda fuera.

| Grupo | Agentes de `agents/` que cubre |
|---|---|
| Coordinación | `ds-doc-orchestrator` |
| Descubrimiento y clasificación | `discovery-agent`, `figma-variable-doc-extractor-agent`, `component-taxonomy-agent` |
| Contenido de uso | `usage-guidelines-agent`, `usage-decision-agent`, `anatomy-structure-agent`, `variants-states-agent`, `content-guidelines-agent`, `examples-agent` |
| Estilo y código | `style-tokens-agent`, `code-api-agent`, `visual-spec-agent` |
| Accesibilidad | `accessibility-agent` |
| Contrato machine-readable | `machine-usage-agent` |
| Revisión y publicación | `editorial-review-agent`, `related-components-agent`, `consistency-audit-agent`, `publishing-agent` |

`machine-usage-agent` queda siempre separado, porque proyecta el contrato `usage.yml` desde contenido ya aprobado. Los 19 archivos de la tabla son los del flujo para componentes. El MVP no usa `ds-doc-batch-orchestrator` ni los agentes de foundations (`foundation-taxonomy-agent`, `foundation-guidelines-agent` y `tokens-scales-assets-agent`).

### Escala

Con el orquestador en modo `dispatched`, dividir el grupo Contenido de uso en un dispatch por agente cuando haya más de 20 componentes o más de dos plataformas.

### Batch

Para documentar un repo completo de design system en una sola invocación, usar el comando `/ds-batch`. Hace que la sesión principal corra la orquestación batch que describe `agents/ds-doc-batch-orchestrator.md`. Es un driver fino sobre el orquestador por componente. No reemplaza nada, solo coordina el fan-out. No es un agente registrado en Claude Code, porque corre en la sesión principal para despachar un subagente `ds-doc-orchestrator` por componente.

#### Fase 0. Pre-pass determinista (sin LLM)

Antes de cualquier dispatch a agentes, dos scripts Node generan los inputs estructurados:

1. `scripts/extract-code.mjs` corre `react-docgen-typescript` (con `react-docgen` como respaldo) sobre cada archivo que matchea los globs de `config/batch.config.yml` y emite `.cache/extracted/<ComponentName>.json`. El campo `api` (props, events y slots) sigue la shape de `code.api` en `schemas/component-doc.schema.yml`, y cada prop trae además `deprecated`. El JSON también lleva `package` (`name`, `version` y `manifest`, tomados del `package.json` con `name` más cercano dentro del repo del DS) y `source_hash`.
2. `scripts/build-inventory.mjs` combina los JSON en `.cache/inventory.yml` siguiendo la shape `componentInventory` de `discovery-agent`. Copia el `source_hash` de cada componente.

El resumen del pre-pass cuenta cuatro estados de extracción: `ok`, `no-component`, `failed` y `name-collision`. La colisión ocurre cuando dos archivos derivan el mismo nombre de componente. No tiene JSON propio y no entra al inventory.

`source_hash` es el SHA-256 del JSON extraído, no del código fuente. El hash cubre el nombre del componente, su descripción, la API completa (props, events y slots, con todos sus campos) y el paquete. Reformatear el código sin cambiar la API no lo altera. Cambiar un tipo, un default, la descripción de una prop o el paquete sí.

El pre-pass no corre bajo `contract-plus-patterns`, que no tiene código de producto. Sin inventory, el batch no tiene de dónde armar el fan-out. En ese profile se corre `ds-doc-orchestrator` una vez por componente.

#### Fase 1. Flujos por componente en paralelo

Para cada entrada del inventory:

- Comparar con la fila del componente en la corrida anterior tres hashes, que son el `source_hash` del componente, el hash del estándar `training/usage-layer-patterns.md` (`standard_hash`) y el hash del playbook que le corresponde (`playbook_hash`). Si ninguno cambió, el componente queda `skipped-unchanged`. Si cambió cualquiera de los tres, se regenera. Ver [Corrida de actualización](orchestrator.md#corrida-de-actualización).
- Componer un `request:` por componente que apunte al JSON extraído como fuente `type: extracted-json` y al código como `type: repo`, e incluya la entrada del inventory como `componentInventory`.
- Despachar con `Task` un subagente `ds-doc-orchestrator` por componente, con el profile de la config (por defecto `code-plus-patterns` cuando los artefactos de entrenamiento de uso existen, y `code-only` como fallback). Ese subagente corre sus pasos especialistas en modo `inline`, ensambla el borrador en `<output_dir>/.staging/components/<kebab>/`, lo audita con `scripts/validate-output.mjs` y publica en `<output_dir>/components/<kebab>/` solo si el gate pasa.
- Correr hasta `concurrency` dispatches en paralelo (por defecto 4).

El extractor de Figma acepta una fuente en vivo (Figma MCP) o un `snapshot` (JSON exportado de variables o de inventario). El profile salta `figma-variable-doc-extractor-agent` solo cuando no hay fuente de diseño, ni en vivo ni snapshot.

Bajo `code-plus-patterns`, la capa de uso se redacta completa a nivel de evidencia `recommended (pattern-derived)` desde los playbooks. Solo la intención de producto queda con `needs_validation` y su scaffolding marker.

#### Fase 2. Global passes secuenciales

Después de que terminan todos los dispatches de la Fase 1, la sesión principal despacha cada agente global como subagente propio, en este orden:

1. `related-components-agent` (modo global) recibe el inventory completo y la lista de docs publicados. Escribe el bloque `related:` en cada doc y actualiza las `alternatives` del `usage.yml` afectado si cambia un "use instead".
2. `machine-usage-agent` (modo `agents-guide`) escribe `output/_meta/agents-guide.md`. Es la guía de consumo de los contratos para agentes de IA, con el índice de componentes por arquetipo y las reglas globales entre componentes.
3. `consistency-audit-agent` (modo `repo-wide`) ejecuta `node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]` y audita terminology drift, variantes no documentadas, prop-type drift, reuso de tokens, integridad de contratos `usage.yml` (ids únicos, alternativas existentes, reglas testeables), el gate de paquete y conflictos de reglas entre componentes. Escribe `output/_meta/audit.yml`.
4. `publishing-agent` (modo `index`) genera `output/_meta/index.md` con la navegación categorizada. Enlaza cada `usage.yml` y publica `agents-guide.md` sin modificarlo.

La Fase 2 corre siempre, incluso si todos los componentes resultaron `skipped-unchanged`, porque agregar o quitar un componente cambia el inventory y, por lo tanto, el índice y los related links.

#### Fase 3. Cierre

Escribe `output/_meta/run-manifest.yml` con el estado de cada componente, los hashes y el resumen de la corrida. Después reporta los conteos de componentes publicados, omitidos y fallidos, y las rutas al manifiesto, a la auditoría y al índice.

#### Output

```text
output/
  components/
    <kebab-name>/
      index.md          # capa humana: técnica y uso
      usage.yml         # capa machine-readable para agentes de IA
  _meta/
    run-manifest.yml
    audit.yml
    index.md
    agents-guide.md     # escrito por machine-usage-agent, publicado por publishing-agent
  .staging/             # solo existe mientras un borrador se audita o si falló el gate
    components/
      <kebab-name>/     # borrador en revisión de un componente que salió blocked
```

#### Idempotencia y resume

`output/_meta/run-manifest.yml` registra en la fila de cada componente su `status` y tres hashes. `source_hash` es el del JSON extraído, `standard_hash` es el SHA-256 de `training/usage-layer-patterns.md` y `playbook_hash` es el SHA-256 del playbook que `training/usage-playbooks/archetype-map.yml` resuelve para el componente, o `null` si su arquetipo es `general`. Una segunda corrida omite los componentes sin cambios en ninguno de los tres. Un componente cuyo orquestador terminó `blocked` o `failed` queda `failed` en el manifiesto. Mantiene su output anterior, su borrador queda en `.staging/` para revisión y se vuelve a encolar automáticamente en la siguiente corrida, que borra ese borrador antes de ensamblar uno nuevo.

#### Invocación

```text
/ds-batch
```

Sin argumentos lee `config/batch.config.yml`. Acepta tres opciones:

- `--config <path>` usa otra config.
- `--force-regen` ignora el cache de hashes y regenera todo.
- `--only <ComponentA,ComponentB>` regenera solo los componentes nombrados.
