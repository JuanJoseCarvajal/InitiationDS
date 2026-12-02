# Tipologías de documentación DS

El workflow distingue dos familias principales: `component` y `foundation`.

## 1. Component documentation

La documentación de componentes explica una pieza reutilizable de UI. Su unidad de análisis es el componente y sus variantes.

Estructura base:

```text
Usage
Style
Code
Accessibility
```

Responde:

- Qué es el componente.
- Cuándo usarlo y cuándo no.
- Variantes, estados y anatomía.
- Reglas de contenido.
- Especificación visual tokenizada.
- API de implementación.
- Accesibilidad del componente.
- Componentes relacionados.

Ejemplos: Button, Tooltip, Accordion, Data table, Modal.

## 2. Foundation documentation

La documentación de foundations explica reglas transversales del sistema. Su unidad de análisis no es una pieza de UI, sino una escala, lenguaje, token set, principio o práctica.

Estructura base:

```text
Overview
Usage
Tokens / Scales / Library
Code / Implementation
Guidelines
Resources
```

Cuando la página sea un overview de foundations, debe funcionar como una taxonomía de contenido:

```text
Foundation overview
- Intro breve del rol de las foundations
- Tokens
- Guidelines
- Styles
- Resources
- Status badges cuando apliquen
```

No todas las foundations tienen las mismas pestañas. El workflow debe permitir estructuras especializadas por dominio:

- `Grid`: Overview, Usage, Code.
- `Color`: Overview, Usage, Tokens, Code.
- `Iconography`: Library como experiencia principal.
- `Motion`: Overview, Principles, Usage, Code.
- `Spacing`: Overview, Scale, Usage, Code.
- `Typography`: Overview, Principles, Type sets, Code.
- `Accessibility`: Overview, Standards, Designer guidance, Developer guidance, Testing.
- `Content`: Overview, Voice, Tone, Writing patterns.

Responde:

- Qué principio o sistema regula.
- Por qué existe.
- Qué otros nombres recibe en la organización.
- Qué conceptos, escalas o modelos lo componen.
- Qué fórmulas o reglas calculables lo definen.
- Cómo se aplica en diseño.
- Cómo se implementa en código.
- Qué tokens, assets o paquetes lo materializan.
- Qué plataformas, modos o temas soporta.
- Qué excepciones o customizaciones son permitidas.
- Cómo se valida.

### Tipos válidos de foundation

El campo `foundation_type` de `schemas/foundation-doc.schema.yml` acepta estos valores:

```text
overview, grid, color, iconography, motion, spacing, typography, accessibility,
content, illustration, logos, elevation, border, radius, tokens, other
```

`illustration` y `logos` son tipos propios y no necesitan caer en `other`. Los módulos que exige cada uno están en la tabla de [Foundation-specific modules](#foundation-specific-modules). En esa tabla, Icons corresponde a `iconography` y Design tokens corresponde a `tokens`.

## Diferencias clave

| Dimensión | Componentes | Foundations |
|---|---|---|
| Unidad | Componente UI | Sistema transversal |
| Página principal | Usage | Overview |
| Evidencia principal | Figma component, Storybook, props | Tokens, escalas, reglas, assets, standards |
| Variantes | Central | Solo si aplica a modes, themes, sets o scales |
| Estados | Central para UI interactiva | Aplica a motion, color states, accessibility |
| Anatomía | Partes del componente | Modelo conceptual, escala o framework |
| Código | API del componente | Packages, CSS tokens, utilities, setup |
| Accesibilidad | Contrato del componente | Reglas globales y criterios de validación |
| Related | Componentes alternativos | Foundations relacionadas y dependencias |

## Plantilla foundation

```text
# Foundation name

Short description.

## Overview
- Purpose
- Why it matters
- System relationship

## Principles
- Principle 1
- Principle 2
- Principle 3

## Core concepts
- Terms and definitions
- Anatomy or model
- Decision framework

## Usage
- When to apply
- When to avoid
- Do
- Don't
- Examples

## Scales, tokens, or library
- Token table
- Scale table
- Theme/mode table
- Asset library

## Implementation
- Design tool guidance
- Code/package guidance
- Syntax examples
- Governance and exceptions

## Accessibility
- Requirements
- Testing methods
- Standards

## Resources
- Packages
- Design kits
- Repos
- References
```

## Foundation-specific modules

| Foundation | Required modules |
|---|---|
| Foundation overview | Taxonomy, grouped cards, short descriptions, lifecycle badges, resource links |
| Tokens | Library, search, filters, token picker, code usage, design usage, migration, reference list |
| Grid | Units, breakpoints, columns, gutters, margins, responsive behavior, layout patterns |
| Color | Anatomy, roles, emphasis levels, themes, tokens, interaction states, inverse tokens, contrast |
| Icons | Library, metaphor, visual style, size, spacing, color tokens, contribution, implementation |
| Motion | Semantic tokens, duration, easing, properties, decision lenses, reduced motion, expression |
| Spacing | Base unit, scale, usage ranges, density, optical adjustment, token references |
| Typography | Typeface, text styles, tokens, units, scaling, hierarchy, implementation helpers |
| Accessibility | Standards, roles by discipline, color, keyboard, screen reader, testing |
| Content | Voice, tone, grammar, terminology, UI copy patterns, inclusive language |
| Illustration | Purpose, types, product usage, emotional context, existing assets, custom request process |
| Logos | Official assets, usage contexts, attribution, alt text, alignment, clearance |
| Elevation | Surface levels, shadow tokens, surface tokens, interaction states, dragged state, component mapping |
| Border | Width tokens, color pairings, default dividers, selected state, focus ring, contrast |
| Radius | Token scale, element mapping, focus pairing, circular radius, special tokens |
| Design tokens | Anatomy, naming, value types, tiers, composite tokens, interoperable format alignment, platforms |

## Foundation enhancements from advanced benchmarks

Agregar estos bloques cuando existan:

- `Aliases`: nombres alternativos comunes usados por equipos.
- `Status & changelog`: estado de diseño e ingeniería y cambios recientes.
- `Anatomy`: partes conceptuales de la foundation, no solo anatomía visual.
- `Formulas`: reglas calculables para escalas, line height, spacing, motion o tokens derivados.
- `Support matrix`: combinaciones permitidas por rol, tamaño, plataforma, modo o tema.
- `Do / Don't / Caution`: recomendaciones positivas, negativas y advertencias contextuales.
- `Mode/platform constraints`: restricciones como light mode only, web only, iOS/Android/Web.
- `Override governance`: cuándo usar defaults, cuándo desviarse y cómo validar estilos rotos.

## Foundation overview grouping

Para overviews de foundations, agrupar las entradas por función:

- `Tokens`: fuente de verdad para nombrar y almacenar decisiones de UI.
- `Guidelines`: reglas transversales para accesibilidad, contenido y prácticas de producto.
- `Styles`: sistemas visuales como spacing, grid, color, typography, iconography, illustrations, logos, elevation, border y radius.

Cada tarjeta debe tener:

- Nombre.
- Descripción de una oración.
- Estado o badge si aplica.
- Link a la página canónica.
- Relación con tokens, código o guidelines cuando sea relevante.

## Foundation content detail patterns

Las páginas foundation profundas deben incluir estos patrones cuando apliquen:

- `Definition`: qué regula la foundation y qué problema resuelve.
- `Conceptual model`: roles, niveles, propiedades, rangos, estados o escalas.
- `Token library`: referencia de valores cuando el sistema tenga muchos tokens.
- `Token pairings`: combinaciones obligatorias, por ejemplo width + color o surface + shadow.
- `Semantic roles`: intención del valor, no solo apariencia.
- `Emphasis levels`: niveles de contraste o prominencia.
- `Interaction states`: default, hovered, pressed, selected, focused, disabled.
- `Mode/theme guidance`: light, dark, inverse, bold surfaces u otros modos.
- `Accessibility hooks`: contraste, focus, reduced motion, legibilidad, alt text.
- `Contribution governance`: preguntas antes de agregar assets nuevos.
- `Page feedback`: mecanismo para mejorar la documentación.
