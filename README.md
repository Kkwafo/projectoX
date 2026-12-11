# Proyecto X · Landing (demo)

Sitio estático en Astro y TypeScript: catálogo de 24 productos con fichas, guía de talles, aclaraciones de personalización, stand creativo y consultas por WhatsApp. No tiene cuentas, pagos, base de datos ni API.

## Requisitos

Node **22.23.4 o superior** (probado con 24.22.2).

```bash
npm ci
npm run dev       # desarrollo en http://localhost:4321
npm run check     # chequeo de tipos (astro check)
npm test          # datos del catálogo, opciones y mensajes de WhatsApp
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4321
```

## Recorrido de la página

Portada (tres accesos: catálogo, WhatsApp, stand) → **¿Qué estás buscando?** (para mí, para mi empresa, para un evento) → Catálogo con buscador y filtros → Stand creativo → Cómo pedir (pasos y aclaraciones del PDF) → Guía de talles → ¿Tenés otra idea? y contacto.

La investigación de referencias y las decisiones de UX están en [`docs/investigacion-ux.md`](docs/investigacion-ux.md).

## Cómo está armado

- **Astro estático + CSS propio + TypeScript del lado del cliente.** Sin frameworks de UI ni librerías de animación.
- **Imágenes:** `<Picture>` de Astro genera AVIF con WebP de respaldo, varios anchos y dimensiones reservadas. Solo la portada carga en el primer momento; el resto usa `loading="lazy"`.
- **Movimiento:** entrada de la portada y microinteracciones en CSS. Las apariciones al hacer scroll usan *scroll-driven animations* (`animation-timeline: view()`), que corren fuera del hilo principal; donde no hay soporte, un `IntersectionObserver` hace lo mismo. El filtro usa View Transitions si el navegador las ofrece. Los efectos de mouse (`src/scripts/effects.ts`) se cargan en diferido y solo con puntero fino. Todo se desactiva con `prefers-reduced-motion`.
- **Grupos de botones** (`.btn-row` + `.btn-row-in`): con container queries se apilan si no entran dos, van de a dos con el impar centrado, o todos en una fila cuando hay lugar.
- **Paneles:** `<dialog>` nativos. En celular son hojas inferiores que se cierran deslizando hacia abajo; en escritorio, modales y un panel lateral para «Mi consulta».
- **Sin JavaScript** el sitio sigue funcionando: cada ficha abre WhatsApp con el nombre del producto y la guía de talles queda en la página.

## Mantener el catálogo

| Qué cambiar | Dónde |
| --- | --- |
| Productos, nombres, aclaraciones por ficha, tablas que aplican | `src/data/catalog.ts` |
| Fotos de producto | `src/assets/products/<id>.png` (fondo transparente) |
| Tablas de talles | `src/data/sizes.ts` |
| Aclaraciones, textos del PDF, opciones de diseño, pasos | `src/data/info.ts` |
| Teléfono, Instagram | `src/data/contact.ts` |
| Textos de WhatsApp | `src/lib/whatsapp.ts` (fijos) y `src/lib/quote.ts` (fichas y consulta) |

**Agregar un producto:** sumá la ficha en `catalog.ts` con su `asks` (lo que se consulta: talles, modelos, colores) y guardá el PNG con el mismo `id`. El build falla si falta la imagen. Actualizá el total en `tests/quote.test.ts`.

**Mejores fotos:** reemplazá el PNG por el original con el mismo nombre. Las actuales salen del PDF y varias tienen poca resolución; nunca se agrandan por encima del original.

El PDF del catálogo queda como insumo local: está excluido en `.gitignore` y `.vercelignore`.

## Consultas por WhatsApp

- **Ficha:** cantidad aproximada, corte (remera: clásico u oversize), talles de la tabla, talles escritos a mano (productos sin tabla), color, diseño y observación. El mensaje incluye lo elegido y pide por WhatsApp solo lo que falta definir. La persona ve el mensaje antes de abrir WhatsApp.
- **Es para:** para mí, mi empresa o un evento. Se elige en la ficha, en Mi consulta o desde las entradas de «¿Qué estás buscando?», y se suma a la primera línea del mensaje.
- **Mi consulta:** varios productos con cantidades y opciones en un solo mensaje. Se guarda en `localStorage` (solo IDs, cantidades y opciones válidas). Si el enlace queda demasiado largo, ofrece copiar el texto y abrir WhatsApp.
- `wa.me/5493516885451` abre el chat de **Carla Lóndero** (comprobado). El enlace del PDF, `wa.link/77pgtq`, redirige a `543516885451` (sin el 9) y queda en el pie como acceso general.

## Demo en Vercel

Creá un proyecto **separado, de prueba**. Vercel marca como *Production* el primer despliegue de un proyecto nuevo.

1. Subí la carpeta a un repositorio (sin el PDF) e importalo en <https://vercel.com/new>, o usá `npx vercel` desde la carpeta.
2. Preset: **Astro** (también está en `vercel.json`). Build: `npm run build`. Salida: `dist`.
3. Usá solo el dominio `*.vercel.app` que te asigne. No conectes un dominio propio.

`vercel.json` agrega caché larga para `/_astro/*` (archivos con hash) y `X-Robots-Tag: noindex`. La página también lleva `noindex`. Cuando se decida publicarla comercialmente, quitá ambas cosas (`src/layouts/Base.astro` y `vercel.json`).

## Pendiente de confirmar

- Precios, stock, horarios, ubicación y entregas no figuran: faltan datos confirmados.
- Logo original: hoy se usa un wordmark de texto.
- La tabla oversize se ofrece como corte de la remera de algodón; confirmá que ese es el producto al que aplica.
- Los mockups muestran «LOGO» y «DISEÑO» de relleno, y los stickers incluyen escudos y personajes de terceros. Revisá esa foto antes de publicar.
# projectoX
