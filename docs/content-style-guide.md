# Guía de contenido y estilo

## Voz

Directa, normativa y útil. La documentación debe tomar decisiones.

Usar:

- "Use [component] when..."
- "Do not use [component] when..."
- "The [variant] is used for..."
- "Avoid..."

Evitar:

- "You may want to..."
- "This could be useful..."
- "Feel free to..."
- Explicaciones largas sin regla accionable.

## Estructura de página

```text
# Component name

Short description.

Tabs:
- Usage
- Style
- Code
- Accessibility

Usage:
- Live demo
- Overview
- When to use
- When not to use
- Decision guidance
- Do/Don't
- Variants
- Anatomy
- Formatting
- Content
- Behavior
- Related components
- References

Style:
- Color
- Typography
- Structure
- Size
- States

Code:
- Package
- Imports
- Basic usage
- API
- Events/slots/methods

Accessibility:
- What the system provides
- Designer responsibilities
- Developer responsibilities
- Keyboard
- Screen reader
- ARIA
- Testing status
```

El orden de la pestaña Usage sigue el de `schemas/component-doc.schema.yml` (`usage`). Decision guidance y Do/Don't no son opcionales. Los quality gates `usage_decision_missing` y `dos_donts_minimum` bloquean la publicación cuando faltan.

## Reglas editoriales

- La primera frase define el componente.
- La segunda frase explica el resultado para el usuario.
- Cada prohibición debe incluir alternativa.
- Las variantes se explican por propósito, no por apariencia.
- Las tablas se usan para specs, tokens, props, estados y opciones.
- Los ejemplos deben usar tareas reales, no textos genéricos.
- Mantener sentence case salvo decisión explícita del DS.
- Separar reglas de uso, estilo, código y accesibilidad.
- Cada comparación de Decision guidance nombra una alternativa que existe en el design system.
- Cada Do/Don't lleva un rationale centrado en el usuario, no en el gusto estético.

## Plantillas

### Overview

```text
[Component] is used to [primary function]. It helps users [outcome] by [mechanism].
```

### When to use

```text
Use [component] when:
- [Specific user need].
- [Specific information or action pattern].
- [Context where this component is stronger than alternatives].
```

### When not to use

```text
Do not use [component] when:
- [Misuse]. Use [alternative] instead.
- [Limitation or risk]. Use [alternative] instead.
```

### Decision guidance

```text
Choose [component] over [alternative] when [condition]. Choose [alternative] when [condition].
Use [exactly one | at most N] [element] per [scope].
```

La sección cubre las comparaciones contra componentes vecinos, las reglas de cardinalidad y énfasis, y el árbol de decisión de la familia. Su forma de datos es `usage.decision` en el schema.

### Do/Don't

```text
Do [imperative rule] to [user benefit].
Don't [specific anti-pattern]. [Redirect or consequence].
Rationale: [user-centered reason].
```

Cada componente lleva al menos tres pares. Cada par tiene un rationale. Su forma de datos es `usage.dos_donts` en el schema.

### Variant

```text
[Variant] is used for [purpose]. Use it when [condition]. Avoid it when [conflict].
```

### Accessibility

```text
The component provides [built-in support]. Designers must [annotation or content requirement]. Developers must [implementation requirement].
```
