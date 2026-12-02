export const MOTION_CRAFT_SKILL = `---
name: motion-craft
description: Filosofía de Design Engineering y animación UI inspirada en Emil Kowalski (Vercel/Linear). Úsala al construir microinteracciones, modales, popovers, dropdowns y transiciones.
---

# Motion Craft — Reglas de Movimiento UI

## Principio Central
> "Los detalles invisibles se acumulan. A veces la mejor animación es no animar."

## Reglas Duras

1. **Curvas correctas según dirección:**
   - Entradas (modales, popovers, toasts, drawers): \`ease-out\` o *spring* con amortiguación natural.
   - Salidas: \`ease-in\` más rápido que la entrada.
   - Nunca uses \`ease-in\` para un elemento que aparece en pantalla.

2. **Escala y origen real:**
   - Popovers, dropdowns y tooltips entran desde \`scale(0.95)\` (o \`0.96\`) con \`opacity: 0 -> 1\`.
   - Prohibido \`scale(0)\` en componentes interactivos.
   - Ajusta \`transform-origin\` hacia el botón o trigger que abrió el popover.

3. **Presupuesto de duración:**
   - Microinteracciones (hover, press, focus): \`100ms - 150ms\`.
   - Dropdowns, tooltips y popovers: máximo \`150ms - 200ms\`.
   - Modales y drawers: \`200ms - 280ms\`.

4. **Solo propiedades compuestas (60fps):**
   - Anima exclusivamente \`transform\` y \`opacity\` (o \`clip-path\` puntual).
   - **Prohibido** usar \`transition: all\`. Declara explícitamente \`transition-property: transform, opacity\`.
   - Prohibido animar \`width\`, \`height\`, \`top\`, \`left\` o \`margin\`.

5. **Interrupciones y Tacto:**
   - Toda animación debe poder interrumpirse si el usuario vuelve a hacer clic o mueve el puntero.
   - Botones primarios pueden usar un sutil \`:active { transform: scale(0.97); }\` para respuesta táctil.

## Elección de Motor + Anime.js v4 (WordPress / Astro / SVG / Layout)

- **CSS puro:** Hover, focus, transiciones simples de estado.
- **Framer Motion:** Componentes interactivos y modales en React/Next.js.
- **Anime.js v4 (\`juliangarnier/anime\`):** Obligatorio cuando el proyecto es **WordPress FSE / Astro / HTML** (sin React), para **SVGs**, **staggers** o transiciones de grilla/filtros con \`createLayout()\`.

### Sintaxis Exacta de Anime.js v4 (Prohibido usar sintaxis vieja v3)
\`\`\`ts
import { animate, stagger, createLayout } from 'animejs';

// Entrada de tarjetas con curva Emil (outQuad, <= 250ms, solo transform + opacity)
animate('.card', {
  opacity: [0, 1],
  y: [12, 0],
  duration: 240,
  delay: stagger(45),
  ease: 'outQuad',
});

// Reacomodo fluido de grillas/filtros (ej. categorías de talleres)
const layout = createLayout('.grid-container');
// tras cambiar clases o filtros en el DOM:
layout.animate({ duration: 240, ease: 'outQuad' });
\`\`\`
`;
