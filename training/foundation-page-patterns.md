# Patrones de contenido para foundations

Fuente: recorrido de paginas foundation anonimizadas. No conservar nombres, URLs ni citas de entrenamiento en este archivo.

## Principio

Las foundations maduras no se documentan como inventarios de valores. Se documentan como sistemas de decision: explican que regula cada foundation, por que existe, como categoriza opciones, como se aplica en producto, como se implementa y como se valida.

Cada pagina debe combinar:

- Definicion: que es y que regula.
- Proposito: que problema resuelve en la experiencia.
- Modelo conceptual: partes, roles, niveles, propiedades o escalas.
- Reglas de uso: que hacer, que evitar y por que.
- Categorizacion: familias, tipos, estados, roles, escalas o rangos.
- Implementacion: como se traduce a tokens, assets, componentes o codigo.
- Accesibilidad: restricciones o requisitos especificos.
- Gobernanza: cuando usar opciones existentes, cuando crear nuevas y como validar.

## Redaccion

La redaccion debe explicar el "por que" antes del "como", pero sin extenderse demasiado.

Patron recomendado:

```text
[Foundation] is/are used to [system function]. It helps teams [user or product outcome] by [mechanism].

Use [foundation rule] when [condition].
Avoid [misuse] because [impact]. Use [alternative] instead.
```

Reglas de estilo:

- Usar frases declarativas.
- Nombrar el impacto en usuarios, no solo la propiedad visual.
- Explicar cada categoria por intencion.
- Incluir ejemplos concretos del tipo de UI donde aplica.
- Usar `must` o `always` solo para reglas obligatorias.
- Usar `prefer` para recomendaciones.
- Usar `avoid` para anti-patrones.
- Usar `Caution` para reglas dependientes del contexto.

## Tokens

La foundation de tokens debe explicar los tokens como lenguaje compartido, no solo como variables tecnicas.

Categorias de contenido:

- `Definition`: que es un token.
- `Anatomy`: nombre, tipo, valor, descripcion, tier.
- `Usage`: como elegir y aplicar tokens.
- `Migration`: como reemplazar valores legacy.
- `Governance`: como proponer o modificar tokens.
- `Reference`: lista o tabla de tokens.

Debe cubrir:

- Tokens como fuente de verdad para decisiones de UI.
- Diferencia entre valor crudo, token semantico y token especifico de componente.
- Anatomia del nombre del token.
- Uso de tokens en codigo.
- Uso de tokens en herramientas de diseno.
- Criterios para elegir el token correcto.
- Riesgos de usar valores crudos.

## Color

La foundation de color debe ir mas alla de paletas. Debe explicar intencion, rol, enfasis, estado y accesibilidad.

Categorias de contenido:

- `Anatomy`: tipos de color como saturated, neutral, alpha o equivalentes.
- `Token naming`: propiedad + rol + enfasis + estado.
- `Roles`: neutral, brand, information, success, warning, danger, discovery, accent, inverse, input o equivalentes.
- `Emphasis`: niveles de contraste o prominencia.
- `Interaction states`: hovered, pressed, selected, focused, disabled.
- `Accessibility`: contraste, fondos bold, inverse tokens.
- `Themes`: light, dark u otros modos.

Reglas de redaccion:

- Definir cada rol por intencion, no por color.
- Explicar cuando una categoria no debe transmitir significado semantico.
- Dar reglas para background, text, border e icon por separado.
- Explicar que los tokens evitan elegir valores manuales.

Ejemplo de regla:

```text
Use accent colors only when the color does not carry semantic meaning. If the color communicates status or severity, use a semantic role instead.
```

## Spacing

La foundation de spacing debe explicar unidad base, escala, densidad y juicio optico.

Categorias de contenido:

- `Base unit`: unidad que determina la escala.
- `Scale`: conjunto limitado de valores.
- `Ranges`: valores compactos, medianos y amplios.
- `Usage`: padding, gap, layout spacing, section spacing.
- `Density`: como cambia el espacio segun densidad de UI.
- `Optical adjustment`: cuando ajustar dentro de la escala.

Reglas de redaccion:

- Explicar spacing como ritmo, jerarquia y escaneabilidad.
- No vender consistencia como regla ciega: documentar juicio visual.
- Dar ejemplos por rango de valores y contexto de UI.

## Typography

La foundation tipografica debe conectar fuentes, estilos, tokens, jerarquia y legibilidad.

Categorias de contenido:

- `Principles`: legibilidad, jerarquia, armonia, expresion.
- `Roles`: display, heading, label, paragraph, code o equivalentes.
- `Text styles`: family, size, line height, weight, letter spacing.
- `Tokens`: diferencia entre text styles en diseno y tokens en codigo.
- `Units`: px, rem u otra unidad, y por que.
- `Usage`: jerarquia, body copy, links, code, mono, emphasis.
- `Accessibility`: legibilidad, zoom, browser defaults, line height.

Reglas de redaccion:

- Explicar tipografia como comunicacion, no solo fuente.
- Decir que estilos usar para texto largo y por que.
- Documentar cuando usar monoespaciada por alineacion o lectura de caracteres.
- Evitar que equipos creen estilos sueltos no vinculados.

## Motion

La foundation de motion debe documentar necesidad, intencion, tempo, accesibilidad y expresion.

Categorias de contenido:

- `Principles`: claridad, continuidad, feedback, expresion.
- `Semantic tokens`: elegir motion por intencion.
- `Token structure`: duration, easing, properties.
- `Decision lenses`: elemento, flujo completo, frecuencia, accesibilidad, marca.
- `Usage`: entrances, exits, hover, feedback, loading, onboarding.
- `Reduced motion`: comportamiento cuando motion esta desactivado.

Reglas de redaccion:

- Preguntar si la animacion aporta informacion o contexto.
- Explicar que UI frecuente debe ser rapida y sutil.
- Explicar que motion expresivo se reserva para momentos de baja frecuencia.
- Documentar que motion nunca debe bloquear el flujo sin aportar significado.
- Incluir reglas contra animaciones simultaneas que compiten por atencion.

## Iconography

La foundation de iconografia debe cubrir significado, estilo, tamanos, uso y contribucion.

Categorias de contenido:

- `Principles`: comprension universal, simplicidad, armonia, intencionalidad.
- `Metaphor`: conceptos reconocibles y no ambiguos.
- `Visual style`: stroke, corners, curves, caps, perspectiva.
- `Size`: default, small, excepciones.
- `Spacing`: bounding box, padding, alineacion con texto.
- `Color`: tokens de icono o texto.
- `Accessibility`: labels, no depender solo del icono.
- `Contribution`: preguntas antes de crear iconos nuevos.

Reglas de redaccion:

- Priorizar iconos existentes antes de crear nuevos.
- Explicar cuando un icono necesita label.
- Documentar criterios de legibilidad a tamano pequeno.
- Advertir contra exceso de detalle, metaforas culturales o perspectiva confusa.

## Illustration

La foundation de ilustracion debe definir proposito, tipos, contexto emocional y moderacion.

Categorias de contenido:

- `Purpose`: explicar ideas complejas, guiar tareas, aportar contexto.
- `Types`: spot, ambient, low-fidelity UI u otros.
- `Usage`: empty states, error states, onboarding, celebrations.
- `Tone`: estado emocional, nivel de celebracion, sobriedad.
- `Do/Don't`: apoyo al copy, evitar ruido visual.
- `Creation`: cuando usar assets existentes vs custom.

Reglas de redaccion:

- La ilustracion debe apoyar el mensaje, no reemplazarlo.
- Explicar impacto cognitivo del exceso visual.
- Reservar assets custom para casos con necesidad narrativa clara.

## Logos

La foundation de logos debe tratar activos oficiales, contextos y restricciones de marca.

Categorias de contenido:

- `Definition`: que representa el logo.
- `Asset types`: wordmark, logomark, lockup, attribution, app logo.
- `Usage contexts`: product UI, marketing, partner, attribution.
- `Do/Don't`: no reconstruir, no deconstruir, no alterar.
- `Accessibility`: alt text.
- `Layout`: alignment, clearance, lists.

Reglas de redaccion:

- Separar uso en producto de uso en marketing.
- Explicar cuando usar componente vs archivo descargable.
- Documentar alt text para experiencias digitales.
- Definir espacio libre y alineacion por peso visual.

## Elevation

La foundation de elevacion debe documentar superficie, profundidad, stacking, sombra e interaccion.

Categorias de contenido:

- `Surface levels`: default, bordered, raised, overlay o equivalentes.
- `Shadow tokens`: profundidad y tipo.
- `Surface tokens`: backgrounds por nivel.
- `States`: hover, pressed, dragged.
- `Transitions`: cambios de elevacion.
- `Component mapping`: que componentes usan cada nivel.

Reglas de redaccion:

- Documentar background, border y shadow juntos.
- Explicar elevacion como relacion entre superficies.
- Usar elevacion alta para drag o overlays temporales.
- No usar sombra solo para separar contenido si borde/color resuelve mejor.

## Border

La foundation de border debe documentar width, color pairing, significado y accesibilidad.

Categorias de contenido:

- `Width tokens`: default, selected, focused.
- `Color tokens`: significado del borde.
- `Pairings`: combinaciones requeridas de width + color.
- `States`: selected, focused, default.
- `Accessibility`: focus ring, contraste cuando aplica.
- `Implementation`: helper/component para foco si existe.

Reglas de redaccion:

- Explicar que width controla prominencia y color controla significado.
- Hacer obligatorias las combinaciones de focus y selected cuando existan.
- Tratar focus ring como requisito funcional, no decorativo.

## Radius

La foundation de radius debe documentar escala, casos de uso y relacion con foco.

Categorias de contenido:

- `Scale`: tokens desde detalles pequenos hasta contenedores grandes.
- `Element mapping`: que tipos de elementos usan cada radio.
- `Full radius`: elementos circulares o relacionados con personas.
- `Special tokens`: tokens exclusivos de un sistema especifico.
- `Focus pairing`: radius del foco si aplica.

Reglas de redaccion:

- Explicar radius como consistencia de forma y cohesion visual.
- Mapear cada token a ejemplos de UI.
- Marcar tokens especiales como excepciones gobernadas.

## Feedback de documentacion

El feedback no es un patron de navegacion; es una senal de calidad de contenido.

Cada pagina debe poder responder:

- Esta guia fue util para tomar una decision?
- Falta una regla, ejemplo o caso de uso?
- Hay conflicto entre diseno, codigo y accesibilidad?
