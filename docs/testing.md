# Testing manual del workflow

## Objetivo

Validar que los agentes producen documentación consistente, evidenciada y publicable antes de conectarlos a fuentes reales.

## Fixtures incluidos

```text
fixtures/component-tooltip/
fixtures/foundation-elevation/
fixtures/figma-variable-extract/
fixtures/sample-ds/
```

Los tres primeros son casos de prueba con salida esperada. Cada uno contiene:

- `input.yml`: entrada simulada para el orquestador.
- La salida esperada, que depende del fixture. `component-tooltip` y `foundation-elevation` traen `expected.md`, una salida Markdown aproximada. `figma-variable-extract` trae `expected.yml`, la salida normalizada esperada según `schemas/figma-variable-extract.schema.yml`.

`fixtures/sample-ds/` es otra cosa. Es un design system mínimo con dos componentes, Button y Tooltip, y un `package.json` que declara el paquete `@example/react`. No tiene salida esperada. Es el objetivo por defecto de `config/batch.config.yml` y sirve para correr el pre-pass y el workflow completo sin un design system real.

### Alcance de los expected

Los `expected` de componente y de foundation cubren la capa técnica, es decir definición, anatomía, variantes, accesibilidad y evidencia. No cubren la capa de uso completa. No traen la guía de decisión, los tres pares Do/Don't mínimos ni el contrato `usage.yml`. Para esa capa, la prueba es la salida de `scripts/validate-output.mjs` (ver [Prueba de salida](#prueba-de-salida)).

## Pre-pass sobre el design system de ejemplo

Requiere Node 18 o superior.

```bash
cd scripts && npm install && npm run all
```

`npm run all` corre `extract-code.mjs` y después `build-inventory.mjs` con `config/batch.config.yml`. En el design system de ejemplo debes ver estas líneas:

```text
extract-code: 2 files matched, 2 extracted, 0 no-component, 0 failed, 0 name_collision → .cache/extracted
build-inventory: 2 components → <repo>/.cache/inventory.yml
```

El pre-pass escribe `.cache/extracted/Button.json`, `.cache/extracted/Tooltip.json` y `.cache/inventory.yml`. Git ignora `.cache/`. Comprueba tres cosas:

- Cada JSON trae `package.name` igual a `@example/react`.
- Cada prop de `api.props` trae el campo `deprecated`, `null` cuando la prop no está deprecada.
- `inventory.yml` trae un `source_hash` por componente, y vuelve a dar el mismo valor si corres el pre-pass otra vez sin tocar la API.

## Procedimiento

1. Leer `input.yml`.
2. Ejecutar mentalmente o con agente el flujo de `docs/orchestrator.md`.
3. Generar la salida en Markdown para los fixtures de componente y foundation, y en YAML para el de Figma.
4. Comparar con `expected.md` o con `expected.yml`.
5. Ejecutar quality gates de `config/quality-gates.yml`.
6. Confirmar que todos los claims críticos tengan nivel de evidencia.

## Prueba de salida

Cuando el workflow escribió archivos en disco, por ejemplo `output/` después de `/ds-batch`, la prueba es el validador determinista:

```bash
node scripts/validate-output.mjs --out <output_dir>
```

El script valida cada `usage.yml` e `index.md`. Comprueba los enums del schema, los ids únicos, las secciones requeridas, el front matter, las etiquetas de evidencia y el paquete contra el JSON extraído. Sale con un código distinto de 0 si hay blockers. Leer el doc no reemplaza esta prueba, porque una auditoría hecha por el mismo agente que redactó puede dar Pass sobre un doc que no valida.

## Criterios de aprobación

Un fixture pasa si:

- Clasifica correctamente `component` o `foundation`.
- Incluye definición y propósito.
- Distingue observado, recomendado y pendiente de validar.
- No inventa tokens, API o comportamiento runtime.
- Publica gaps visibles.
- No conserva referencias de entrenamiento.

Una salida en disco pasa además si `scripts/validate-output.mjs` termina con código 0.

## Siguiente set recomendado

Agregar fixtures para:

- Componente complejo con selección, expansión, toolbar y paginación.
- Foundation de color con roles, emphasis levels, states y contraste.
- Foundation de typography con roles, escala, fórmulas y soporte por plataforma.
