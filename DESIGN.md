# ConhdeHelena — Sistema de Diseño

**Dirección de arte:** Boutique Artesanal Editorial. Regalos personalizados y eventos en Sevilla: cálido, táctil, elegante — lo opuesto a una plantilla genérica de IA (sin gradientes violeta/SaaS, sin tarjetas flotantes sobre fondos blancos fríos).

**Nota de proceso:** la búsqueda automática de `ui-ux-pro-max --design-system` con las palabras clave de este proyecto devolvió paletas de SaaS/fintech (burgundy, violeta) que no encajaban — su base de datos está orientada a producto digital, no a comercio artesanal. Se descartó ese resultado. La paleta y tipografía de abajo vienen directamente del brief, validadas contra el dominio `style` del mismo buscador, donde **"Nature Distilled"** (terracota, sand, crema, calidez hecha a mano) sí fue una coincidencia real — se usó como referencia de textura/movimiento, no de color exacto.

## Paleta

| Token | Hex | Uso |
|---|---|---|
| `--color-cream` | `#FAF7F5` | Fondo principal cálido |
| `--color-sand` | `#F2EBE5` | Superficies secundarias, tarjetas |
| `--color-charcoal` | `#2C2523` | Texto principal |
| `--color-muted` | `#6E625F` | Texto secundario |
| `--color-brand` | `#FFC2CE` | Rosa extraído del logo (wash suave: fondos de badges, acentos decorativos) |
| `--color-brand-dark` | `#A51D4F` | Versión profunda del mismo tono, para texto/botones — `#FFC2CE` solo no pasa contraste AA sobre fondos claros |

**Extracción del logo:** color dominante muestreado directamente de los píxeles del trazo de pincel en `public/images/logo_rosa.png` (no estimado a ojo): RGB(255,196,208) ≈ `#FFC4D0`, matiz ~348°. Esa es la base del wash claro (`--color-brand`).

Para la variante oscura (`--color-brand-dark`, botones/texto sobre fondo claro), oscurecer el mismo matiz 348° se leía como **rojo/vino**, no rosa — a esa claridad y saturación, un matiz tan cercano al rojo puro (0°) deja de percibirse como rosa. Se corrigió desplazando el matiz a ~338° (más hacia el magenta/frambuesa) mientras se mantenía el mismo nivel de contraste: `#A51D4F`, 7.3:1 sobre blanco, supera AA con margen.

**Decisión de acento — resuelta:** la web usaba dorado (`--color-primary: #c5a059`) como acento (botones, "magia" del hero, precios). Se reemplazó por completo por `--color-brand-dark` (rosa/frambuesa) como `--color-primary` en todo el sitio público — un solo punto de cambio en `globals.css`, sin tocar componentes, porque ya usaban tokens semánticos (`bg-primary`, `text-primary`) en vez de hex hardcodeado. Se corrigieron dos excepciones que sí tenían el dorado hardcodeado fuera del token: el glow/partículas 3D del hero (`HeroScene.tsx`) y el botón de `CookieBanner.tsx`.

## Estado de la Fase 2

Revisadas todas las vistas del alcance (Header/Footer, Home, Productos, Personaliza, Nosotros, Hablemos). La mayoría ya cumplía los principios de este sistema (rounded-2xl/rounded-full, sombras suaves, transiciones 150-300ms, scroll-reveals) antes de este trabajo — el cambio real fue el color de acento (arriba) y:

- **Favicon** (`src/app/icon.png`): el recorte anterior (monograma muy ajustado) se volvía un borrón ilegible a 16-32px. Se regeneró a partir del logo circular completo (mismo que usa el navbar) — un círculo con bloque de color se reconoce como marca aunque el texto no se lea.
- **Productos** (`ProductosClient.tsx`): no existía ningún filtro por ocasión/categoría, pedido explícito del brief. Se añadió una barra de pills (Todos + categorías detectadas de los productos) con reflow animado del grid vía `framer-motion` (`layout` + `AnimatePresence`), sin tocar el resto de la lógica ni los datos.

No se tocaron Personaliza (ya era un flujo paso a paso con línea de progreso) ni Nosotros/Hablemos (ya tenían layout editorial, formulario con estados y tarjeta de WhatsApp con tracking 3D) — rehacerlos sin contenido nuevo real (fotos, testimonios) habría sido forzar cambios cosméticos sin motivo, o inventar contenido falso.

## Fase 3 — Auditoría técnica y pulido (Impeccable + web-design-guidelines)

Se instaló el plugin Impeccable (`pbakaus/impeccable`) y se corrió su detector (`impeccable detect`) sobre el código y sobre las páginas renderizadas (Home, Productos, detalle de producto, Personaliza, Nosotros, Hablemos), más una revisión manual contra las guías de interfaz de Vercel (`web-design-guidelines`). Hallazgos corregidos:

- **Contraste WCAG AA**: copyright del footer, enlace "Volver a la colección", etiquetas de contacto (Email/Teléfono/Taller) y nota final del formulario estaban todos por debajo de 4.5:1 — subidas de opacidad.
- **Acento rosa sobre fondo oscuro**: `--color-primary` (afinado para fondos claros) fallaba contraste AA en las dos secciones CTA de fondo oscuro ("especial", "nombre"). Se usa `--color-brand` (el rosa pastel) en esos dos casos puntuales.
- **Patrones "IA genérica" (regla de Impeccable, no estética nuestra)**: texto con gradiente en "magia" → color sólido; halo de sombra coloreada sobre fondo oscuro en los botones CTA → sombra neutra; "kicker" (etiqueta pequeña en mayúsculas sobre un título) en los 3 pasos de Personaliza, prohibido sin excepción por las reglas de Impeccable → el número de paso se integró en el propio título y el nombre de la fase se movió a pie de foto, sin perder información.
- **Jerarquía de encabezados**: Productos, detalle de producto, Personaliza y Hablemos saltaban de `h1` a `h3` sin `h2` — corregido en cascada (incluye corregir dos saltos nuevos que esto mismo introdujo con cajas que usaban `h4`).
- **Teclado/foco**: el botón de menú móvil tenía `focus:outline-none` sin reemplazo (invisible para teclado); las tarjetas de producto no mostraban ningún foco visible. Ambos corregidos con `focus-visible:ring`.
- **Formulario de pedido (`OrderModal`)**: labels no asociados a sus inputs (`htmlFor`/`id`), faltaba `autocomplete`, y los botones +/- de cantidad no tenían `aria-label`. Corregido.
- **Selector de ocasión en Hablemos**: le faltaba semántica de listbox (`aria-haspopup`, `aria-expanded`, `role="listbox"`/`"option"`) — añadida sin cambiar el comportamiento visual.
- **Párrafos huérfanos**: se añadió `text-wrap: pretty` global en vez de editar frase por frase.

**No corregido a propósito** (quedó documentado, no es un defecto técnico):
- El detector marca el fondo crema (`#fffcf9`) como "paleta IA por defecto" en todas las páginas. Es la paleta de marca ya establecida antes de este proyecto, no un reflejo de IA — queda como decisión de marca, no de accesibilidad.
- Contraste de los `placeholder` del formulario de contacto (1.9:1): severidad "advisory", y es la convención estándar de placeholders (de baja énfasis a propósito).

Verificado: `npx tsc --noEmit`, `npm run build` y `impeccable detect --json --changed` limpios tras cada tanda de cambios.

## Tipografía

| Token | Fuente | Pesos cargados |
|---|---|---|
| `--font-serif` | Cormorant Garamond | 400, 500, 600, 700 (+ itálica) |
| `--font-sans` | Plus Jakarta Sans | 400, 500, 600, 700, 800 |

Cargadas vía `next/font/google` en `src/app/layout.tsx` (sin `@import` externo, sin layout shift). Ya están conectadas a `font-serif` / `font-sans` de Tailwind en `globals.css` — **esto ya cambió visualmente toda la web** (títulos y cuerpo), porque esas clases ya se usaban en todas las páginas. No hace falta tocar ninguna página para ver el cambio de tipografía; sí hace falta la Fase 2 para todo lo demás (colores, layout, microinteracciones).

## Espaciado y forma

- Escala de tipografía modular: 12 / 14 / 16 / 18 / 24 / 32 / 48+
- Separación mínima entre elementos táctiles: 8px
- Bordes finos: `border-charcoal/10` (nunca bordes sólidos duros)
- Radios suaves: `rounded-2xl` en tarjetas e imágenes, `rounded-full` en botones y pills
- Sombras: suaves y difusas, nunca duras ni con tinte de color

## Principios de interacción (de cara a Fase 2, con Emil Kowalski)

- Transiciones de 150–300ms en UI estándar; nunca `ease-in` en entradas
- `transform/opacity` únicamente para animar (nunca `width/height`)
- Hover solo bajo `(hover: hover) and (pointer: fine)` — nada de estados fantasma en móvil
- Respetar `prefers-reduced-motion` en toda animación nueva

## Checklist antes de entregar cada vista (Fase 2–3)

- [ ] Contraste de texto ≥ 4.5:1
- [ ] Focus visible por teclado en todo elemento interactivo
- [ ] Objetivos táctiles ≥ 44×44px
- [ ] Sin iconos-emoji; solo SVG (Lucide, ya en uso)
- [ ] `prefers-reduced-motion` respetado
- [ ] Responsive verificado en 375 / 768 / 1024 / 1440px
