# DS Documentation Workflow

[English](README.md) · **Español**

Un workflow multiagente para [Claude Code](https://claude.com/claude-code) que documenta un design system dos veces. Una para las personas que diseñan y construyen con él, y otra para los agentes de IA que construyen UI con él. Lee el código de tus componentes, y también Figma, Storybook, tokens o documentación existente cuando los tienes. Pasa cada componente por una línea de agentes especialistas y revisa cada página contra quality gates y un validador determinista antes de publicarla. Cada afirmación lleva su nivel de evidencia.

[![La línea de documentación. Cada máquina es un agente, agrupado por capa, de la recepción al despacho](preview.png)](media/ds-documentation-workflow.mp4)

▶ **El video, de menos de un minuto.** Un Button recorre toda la línea y después un Tooltip con fuente Figma se detiene en el quality gate. Está en [`media/ds-documentation-workflow.mp4`](media/ds-documentation-workflow.mp4). Para usarlo tú, abre [`site/index.html`](site/index.html) en un navegador. Es un solo archivo autocontenido.

![Un Button recorre la línea. Recepción, capa de uso, capa técnica, ejemplos y vecinos, contrato máquina, control de calidad y despacho](media/workflow.gif)

---

## Contenido

- [Qué obtienes](#qué-obtienes)
- [Un recorrido](#un-recorrido)
- [Inicio rápido](#inicio-rápido)
- [Documentar un componente](#documentar-un-componente)
- [Apúntalo a tu design system](#apúntalo-a-tu-design-system)
- [Profiles](#profiles)
- [Qué hay en este repo](#qué-hay-en-este-repo)
- [Límites conocidos](#límites-conocidos)
- [Lecciones de corridas reales](#lecciones-de-corridas-reales)
- [Para agentes](#para-agentes)
- [Créditos y licencia](#créditos-y-licencia)

## Qué obtienes

| Archivo | Para quién | Qué contiene |
| --- | --- | --- |
| `components/<name>/index.md` | Quienes diseñan y desarrollan | La capa técnica (anatomía, variantes, estados, tokens, API de código, accesibilidad) y la capa de uso (cuándo usarlo, cuándo no, guía de decisión, pares Do/Don't con su razón). Cada afirmación termina con una etiqueta de evidencia como `[observed · code]`. |
| `components/<name>/usage.yml` | Agentes de IA y herramientas que construyen UI con el design system | Un contrato consultable que refleja la capa de uso. Criterios de selección, alternativas, variantes, reglas verificables por máquina, reglas de contenido, composición y guía de props. Su forma está en `schemas/usage-contract.schema.yml`. |
| `_meta/agents-guide.md` | Agentes de IA | Cómo leer los contratos, con los componentes agrupados por arquetipo y las reglas que cruzan componentes. |
| `_meta/index.md` | Todos | Navegación por categoría que enlaza cada página y cada contrato. |
| `_meta/audit.yml` | Quienes mantienen el sistema | La auditoría del repo completo, con la salida de `scripts/validate-output.mjs`. |
| `_meta/run-manifest.yml` | La siguiente corrida | Estado y hashes por componente, para que `/ds-batch` regenere solo lo que cambió. |

El profile `code-only` escribe `index.md` sin `usage.yml`.

## Un recorrido

Cuadros del [explicador](site/index.html). Los datos vienen de una corrida real de 71 componentes sobre un design system React privado, con el nombre del paquete anonimizado.

### Una estación, su orden de trabajo y la bitácora

![La estación del quality gate seleccionada. Qué revisa, el request que recibió el orquestador y la bitácora de estaciones terminadas](media/01-station.png)

Selecciona una máquina para ver qué agente es, qué lee, qué agrega y qué etiquetas de evidencia puede escribir. La orden de trabajo es el request que recibe el orquestador, y la bitácora registra cada estación al terminar.

### El gate detiene lo que no pasa

<img src="media/02-gate-log.png" alt="La bitácora. El quality gate rechaza la pieza porque falla dos_donts_minimum, y el componente queda bloqueado con su borrador en .staging" width="300">

El gate revisa los blockers del profile. Los estructurales (schema, ids de reglas, secciones requeridas, nombre del paquete) los comprueba `scripts/validate-output.mjs`, sin ningún LLM. Si uno falla, no se publica nada. El borrador queda en `output/.staging/` para revisión y el componente sale `blocked`. Activa *Forzar fallo en el gate* en el explicador para verlo.

### Lo que sale de la línea

![El index.md de Button con la capa que escribió cada sección, junto a su contrato usage.yml](media/03-outputs.png)

Cada sección de `index.md` muestra qué capa de la línea la escribió, y `usage.yml` lleva las reglas máquina, recortadas aquí a las dos primeras.

### El repositorio completo

![La planta del batch. El pre-pass, cuatro carriles de componentes, las pasadas globales y el run manifest, con las cifras de la corrida real](media/04-batch.png)

`/ds-batch` corre un pre-pass determinista y luego un subagente `ds-doc-orchestrator` por componente, cuatro a la vez por defecto. Después corre las pasadas globales en orden (componentes relacionados, la guía para agentes, la auditoría del repo y el índice). Cierra con el run manifest, que le permite a la siguiente corrida saltarse lo que no cambió.

## Inicio rápido

La configuración por defecto apunta a `fixtures/sample-ds`, un design system mínimo con un Button y un Tooltip, así que el workflow corre sin que prepares nada.

**Necesitas** Node.js 18 o posterior y [Claude Code](https://claude.com/claude-code).

1. Corre el pre-pass determinista. Lee los componentes de ejemplo con `react-docgen-typescript` y no usa ningún LLM.

   ```bash
   git clone https://github.com/johanvillalbab/ds-documentation-workflow.git
   cd ds-documentation-workflow/scripts && npm install && npm run all
   ```

   Esto escribe `.cache/extracted/Button.json`, `.cache/extracted/Tooltip.json` y `.cache/inventory.yml`. `/ds-batch` corre este paso por su cuenta, así que hacerlo antes es opcional. Sirve para revisar la salida del pre-pass por separado.

2. Abre Claude Code en la raíz del repositorio, para que cargue `.claude/`, y corre el comando batch.

   ```text
   /ds-batch
   ```

   El comando acepta `--config <ruta>` para otra configuración, `--force-regen` para ignorar la caché de hashes y `--only <ComponenteA,ComponenteB>` para regenerar solo algunos, por ejemplo `/ds-batch --only Button`. La sesión principal corre el batch. Despacha un subagente `ds-doc-orchestrator` por componente, hasta `concurrency` en paralelo, corre las pasadas globales y escribe el resultado en `output/`. Cada componente se redacta en `output/.staging/components/<name>/`, se revisa con `scripts/validate-output.mjs` y pasa a `output/components/<name>/` solo si la revisión aprueba.

3. Lee el resultado y valídalo.

   ```text
   output/components/button/index.md
   output/components/button/usage.yml
   output/_meta/index.md
   output/_meta/agents-guide.md
   output/_meta/audit.yml
   output/_meta/run-manifest.yml
   ```

   ```bash
   node scripts/validate-output.mjs --out output
   ```

   El validador revisa cada `usage.yml` e `index.md` sin LLM y sale con un código distinto de 0 si encuentra blockers. Un componente que no pasa sale `blocked`, conserva su salida anterior y deja su borrador en `output/.staging/components/<name>/` para revisión.

## Documentar un componente

Para documentar un solo componente o una foundation en lugar del repositorio entero, pídele a Claude Code que use el agente `ds-doc-orchestrator` y dale un request. Este documenta el Tooltip de ejemplo.

```yaml
request:
  doc_type: component
  name: Tooltip
  language: es
  sources:
    code:
      - label: extracted-api
        type: extracted-json
        locator: .cache/extracted/Tooltip.json
      - label: source
        type: repo
        locator: fixtures/sample-ds/packages/react/src/tooltip/tooltip.tsx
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
    profile: code-plus-patterns
```

Claude Code corre el agente como subagente, así que sus pasos especialistas corren `inline` en su propio contexto. Si quieres que cada especialista corra como subagente propio (`dispatched`), pídele a la sesión principal que actúe como orquestador y siga `agents/ds-doc-orchestrator.md` con el mismo request.

El contrato completo del request está en [docs/orchestrator.md](docs/orchestrator.md).

## Apúntalo a tu design system

Edita `config/batch.config.yml`.

```yaml
ds_repo_path: ../mi-design-system
component_globs:
  - packages/react/src/**/*.tsx
profile: code-plus-patterns
language: es
```

- `ds_repo_path` es la carpeta de tu design system. Una ruta relativa se resuelve desde la raíz de este repositorio, y una absoluta también sirve.
- `component_globs` elige un archivo fuente por componente, relativo a `ds_repo_path`. `exclude_patterns` quita tests, stories y mocks. `tsconfig_path` es opcional.
- `profile` elige los quality gates (ver abajo), `language` es `en` o `es`, y `concurrency` limita cuántos componentes corren en paralelo.
- `output_dir` y `cache_dir` son `./output` y `./.cache` por defecto. Git ignora los dos.

El extractor toma el paquete de cada componente del `package.json` más cercano que tenga `name`, así que mantén uno dentro de `ds_repo_path`. Un componente sin paquete queda como `needs_validation` en lugar de llevar un nombre adivinado.

Corre `/ds-batch` otra vez después de cada cambio. Un componente se regenera solo si cambiaron sus datos extraídos (API, descripción o paquete), el estándar de uso o su playbook. `--force-regen` regenera todo.

## Profiles

Un profile decide qué quality gates se relajan y de dónde salen los datos técnicos. Se elige con `profile` en `config/batch.config.yml` o con `config.profile` en un request.

| Profile | Úsalo cuando | Fuente técnica | Capa de uso | Pre-pass de código |
| --- | --- | --- | --- | --- |
| `code-only` | Solo tienes el código de los componentes. También es el respaldo automático cuando faltan los archivos de training. | Extraída del código | Andamiaje. Los blockers que necesitan contexto de diseño o playbooks bajan a warning, los vacíos llevan marcas `needs_validation` y no se escribe `usage.yml`. | Corre |
| `code-plus-patterns` (por defecto) | Tienes el código y los archivos de training en `training/`. | Extraída del código | Completa y obligatoria. Se escribe como `recommended` (derivada de patrones) a partir de los playbooks, con un `usage.yml` válido y al menos tres pares Do/Don't. Solo la intención de producto queda `needs_validation`. | Corre |
| `contract-plus-patterns` | El design system no tiene código de producto. | Un contrato de componente aprobado (props, variantes, estados) más snapshots de diseño. El contrato y las decisiones aprobadas del equipo cuentan como `observed`. | Igual que `code-plus-patterns`. | No corre. Usa `ds-doc-orchestrator` una vez por componente. |

Los archivos de cada profile están en `config/profiles/`.

Con `contract-plus-patterns` el request lleva el contrato en `sources.contract` y las decisiones aprobadas del equipo en `sources.decisions`. El paquete sale del contrato. Si el contrato no declara ninguno, queda como `needs_validation` y nunca se infiere. Hay un request de ejemplo en [docs/orchestrator.md](docs/orchestrator.md#ejemplo-bajo-contract-plus-patterns).

## Qué hay en este repo

```
.claude/agents/ds-doc-orchestrator.md   el agente por componente
.claude/commands/ds-batch.md            el comando /ds-batch
agents/                                 una especificación por agente, más la spec del batch que sigue la sesión principal
config/                                 config del batch, quality gates, modelo de evidencia, glosario y profiles
schemas/                                contratos de salida para componentes, foundations, extractos de Figma y usage.yml
training/usage-layer-patterns.md        el estándar de redacción de la capa de uso
training/usage-playbooks/               un playbook por arquetipo, más archetype-map.yml
training/foundation-page-patterns.md    patrones de contenido para páginas de foundation
scripts/                                el pre-pass (extract-code.mjs, build-inventory.mjs) y validate-output.mjs
fixtures/                               casos de prueba de los flujos de componente, foundation y Figma, y sample-ds/
docs/                                   workflow, diagramas, contrato del orquestador, tipologías, guía de estilo, pruebas
site/index.html                         el explicador visual
media/                                  el video, el GIF y los cuadros del recorrido
```

| Doc | Qué cubre |
| --- | --- |
| [docs/workflow.md](docs/workflow.md) | Flujo de agentes, profiles, quality gates y fases del batch. |
| [docs/workflow-diagram.md](docs/workflow-diagram.md) | Diagramas ASCII de la capa de training, el flujo por componente, las fases del batch y el árbol de salida. |
| [docs/orchestrator.md](docs/orchestrator.md) | Contrato del orquestador. Forma del request, reglas de evidencia, resolución de conflictos y forma del resultado. |
| [docs/documentation-typologies.md](docs/documentation-typologies.md) | Tipos de documentación de componentes y foundations. |
| [docs/content-style-guide.md](docs/content-style-guide.md) | Reglas editoriales y estructura de página. |
| [docs/testing.md](docs/testing.md) | Procedimiento de prueba manual y fixtures. |

El workflow también crea `.cache/` y `output/`. Git ignora los dos.

## Límites conocidos

- Las afirmaciones marcadas `needs_validation` necesitan una persona. Cubren comportamiento en runtime, pruebas de accesibilidad, el significado de variantes propias de la marca, guía de flujos de producto y vínculos con tokens. La guía de uso marcada `pattern-derived` sigue los playbooks internos y necesita que tu equipo de diseño la ratifique antes de tratarla como norma.
- Leer Figma en vivo requiere un servidor MCP de Figma conectado a Claude Code. Sin él, pasa un `snapshot` JSON exportado de variables o inventario. Sin ninguna fuente de diseño, el extractor de Figma se salta.
- Si dos archivos fuente derivan el mismo nombre de componente, el pre-pass se queda con el primero por orden de ruta y marca el otro como `name-collision` en `.cache/extracted-index.json`. Elige el archivo correcto con `exclude_patterns`.
- En Claude Code los especialistas de cada componente corren `inline` dentro del subagente del componente, así que el paralelismo es por componente y no por especialista.
- El pre-pass de código lee solo componentes React y TypeScript. Un design system en otro stack, o uno sin código de producto, necesita el profile `contract-plus-patterns`.
- Los fixtures cubren la capa técnica. Sus archivos `expected` no tienen guía de decisión, ni pares Do/Don't, ni `usage.yml`, y se revisan a mano. `scripts/validate-output.mjs` es la revisión de una salida completa.
- La revisión de paquete de `scripts/validate-output.mjs` lee las líneas `import` estáticas de la sección Code de cada `index.md`. Si esa sección muestra el código fuente del propio componente y ese código importa el nombre del componente desde un paquete de terceros, la línea sale como paquete equivocado.
- Los docs de proceso en `docs/` están en español, salvo `docs/workflow-diagram.md`. `agents/`, `schemas/`, `config/` y `.claude/` están en inglés. `training/` está en inglés salvo `training/foundation-page-patterns.md`, que está en español. `site/index.html` está en español. La documentación generada sigue el ajuste `language`, inglés por defecto.

## Lecciones de corridas reales

- **Una auditoría autoinformada deja pasar lo que no debe.** En una corrida real de 71 componentes, 56 de los 71 contratos `usage.yml` citaban un paquete que no existe, con siete nombres de paquete distintos en toda la corrida, y la auditoría que reportaron los propios agentes dio Pass. Por eso el pre-pass registra el paquete real de cada componente, existe el gate `code_package_unverified` y `scripts/validate-output.mjs` revisa la salida sin LLM.
- **No todo design system tiene código.** Un design system sin código de producto tuvo que documentarse desde un contrato de componente aprobado y las decisiones del equipo. De ahí salió el profile `contract-plus-patterns`.
- **Las fuentes de diseño no siempre están en vivo.** Sin conexión a Figma, bastó un snapshot exportado de variables o inventario, así que el extractor de Figma acepta una fuente `snapshot`.

## Para agentes

Si alguien te pide correr este workflow, lee primero [docs/workflow.md](docs/workflow.md) y `.claude/commands/ds-batch.md`. Corre el pre-pass (`cd scripts && npm install && npm run all`) y muéstrale el inventario antes del batch. Nunca apuntes `ds_repo_path` a un repositorio sin su sí. Trata cada afirmación `needs_validation` como una pregunta para su equipo de diseño, no como norma. Después de una corrida, `node scripts/validate-output.mjs --out output` tiene que salir con 0 antes de dar la documentación por terminada.

## Créditos y licencia

- Workflow, agentes y playbooks de [Sho](https://github.com/johanvillalbab).
- El pre-pass lee los componentes con [react-docgen-typescript](https://github.com/styleguidist/react-docgen-typescript) y [react-docgen](https://github.com/reactjs/react-docgen) (MIT).
- El explicador incluye la tipografía D-DIN de Datto Inc., bajo la SIL Open Font License 1.1.

El código, las definiciones de agentes, los schemas, la configuración y los fixtures usan MIT, ver [LICENSE](LICENSE). El contenido escrito en `docs/`, `training/`, `site/` y `media/` usa CC BY 4.0, ver [LICENSE-CONTENT](LICENSE-CONTENT).
