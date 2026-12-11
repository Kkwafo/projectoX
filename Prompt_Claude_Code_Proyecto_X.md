# Proyecto X · Prompt para Claude Code

Guardá este archivo y `Catalogo A4 Proyecto X V4.pdf` en la carpeta del proyecto. Si ya tenés el logo original o fotos con mejor resolución, agregalos junto al PDF.

- **Mi recomendación para esta primera versión:** iniciá Claude Code con `claude --model opusplan --permission-mode plan`. Pedile «Leé @Prompt_Claude_Code_Proyecto_X.md, ubicá el catálogo y ejecutá el encargo». Opus trabaja durante la planificación. Al aprobar el plan, Claude Code pasa a Sonnet para la implementación.
- **Si priorizás el consumo:** iniciá con `claude --model sonnet` y usá la misma instrucción. El brief ya fija el diseño, el alcance y la arquitectura. Usá Opus puntualmente si la dirección visual sigue floja después de una revisión en el navegador o si aparece un problema que Sonnet no consigue aislar. Haiku es opcional para una tarea mecánica y acotada con un resultado fácil de comprobar. Para extraer texto, enumerar imágenes y contar fichas, preferí herramientas determinísticas.
- Si tu instalación no ofrece `opusplan`, elegí los modelos manualmente con `/model`. Para limitar la relectura, conservá la misma sesión y el plan aprobado.

[Configuración de modelos de Claude Code](https://code.claude.com/docs/en/model-config) · [CLI](https://code.claude.com/docs/en/cli-reference) · [Uso y costos](https://code.claude.com/docs/en/costs)

## Encargo para Claude

Diseñá, implementá y probá una landing para **Proyecto X**, un emprendimiento de productos personalizados que trabaja por unidad y por cantidad y ofrece un stand creativo para eventos. El sitio tiene que causar impacto al abrir, mostrar todo el catálogo y convertir el interés en consultas por WhatsApp. Entregá un proyecto funcional, listo para probar como demo en Vercel.

### 1. Revisá el catálogo y decidí el plan

Usá `Catalogo A4 Proyecto X V4.pdf` como fuente. Si la carpeta ya tiene código, inspeccionalo antes de crear el proyecto y aprovechá su base si cumple el alcance. En una carpeta vacía, inicializá Astro con la plantilla mínima y TypeScript. Empezá con un plan breve que identifique activos, dirección visual, orden de implementación y pruebas. Una vez que puedas editar, avanzá hasta verificar la entrega.

Extraé texto e imágenes con las herramientas disponibles, por ejemplo `pdftotext -layout`, `pdfimages -list` y PyMuPDF para extraer imágenes con su máscara de transparencia. Abrí páginas representativas para confirmar la composición y asociá cada mockup con su ficha. Usá originales de la empresa cuando estén disponibles. Si alguna imagen del PDF no se puede aislar, recortá el producto a buena resolución y sin rótulos de la página. Si no hay material aprovechable, registrá qué activo falta y usá una ficha tipográfica legible. Mantené el PDF original como insumo local. La web debe servir los activos optimizados y el contenido estructurado.

| Páginas | Contenido |
| --- | --- |
| 1–2 | Marca Proyecto X y propuesta «Leemos tus ideas», incluida la invitación a consultar por productos fuera del catálogo. |
| 3 | Buzo, remera de algodón, chomba y gorra trucker. |
| 4 | Piluso, medias altas, medias ¾ o soquetes y delantal. |
| 5 | Body bebé, babero, tote bags y bandera personalizada. |
| 6 | Bazar. Taza, mate, vaso térmico, botellas, vaso y jarro chopp. |
| 7 | Oficina / Empresariales. Bolsa de friselina, stickers DTF UV personalizados, almohadón, llavero o medallas, bolsa de lienzo y bandas de egresados. |
| 8 | Stand creativo. Servicio de personalización de productos en el momento para eventos. |
| 9–12 | Modelos ilustrativos, modalidad de compra, condiciones de diseño, archivos, señas, renders y aprobación. |
| 13–14 | Tablas de talles para remeras de algodón y chombas, y para remeras oversize. Copiá cada medida desde el PDF en cm. La tabla oversize queda en la guía de talles. |
| 15 | Carla Lóndero, 3516 88-5451, WhatsApp [wa.link/77pgtq](https://wa.link/77pgtq) e Instagram [@proyectandounestilo](https://www.instagram.com/proyectandounestilo/). |

La portada tiene texto residual de una plantilla en la capa de extracción. Omití «BORCELLE» y «WWW.SITIOINCREIBLE.COM». Usá **Proyecto X** como nombre visible. Conservá las aclaraciones sobre modelos, colores y talles por ficha cuando estén presentes. Dejá precios, stock, horarios, ubicación y condiciones de entrega fuera de la demo hasta contar con datos confirmados.

### 2. Construí la experiencia visual

**Dirección de arte.** Tomá del catálogo el negro, el blanco, el amarillo lima cercano a `#D7DF23`, las flechas y los títulos condensados. Usá superficies claras y neutras para distinguir bien los productos blancos y negros. Anton es una opción para titulares. Combiná con una sans legible para el cuerpo, como DM Sans. Cargá fuentes web con licencia apta. Usá el logo original si está disponible o componé un wordmark de texto con «Proyecto X». Escribí en español argentino y usá voseo.

**Primer pantallazo.** Abrí con una composición asimétrica y un titular grande, por ejemplo «Tu idea, hecha producto.» Acompañalo con una frase que ubique el negocio, como «Productos personalizados por unidad y por cantidad». Mostrá tres recortes reconocibles del PDF, por ejemplo remera, mate y tote bag, a escalas diferentes. Dejá visibles «Ver catálogo» y «Consultar por WhatsApp». En celular, reordená título, acciones e imágenes para conservar el impacto y dar acceso rápido al catálogo.

**Movimiento.** Diseñá una entrada con máscaras o desplazamientos cortos para el título y la composición de productos. Hacé que el cambio de negro a gris en el catálogo acompañe el scroll y reservá una segunda intervención visual para «Stand creativo». Sumá respuesta inmediata al filtrar y al agregar un producto a una consulta. Usá CSS y un observador de intersección si hace falta. Concentrá la animación en esos momentos, con scroll nativo, contenido visible durante la carga y una variante estática con `prefers-reduced-motion`. Evitá loaders, carruseles automáticos y librerías de animación que no aporten al resultado.

**Recorrido.**

1. Encabezado compacto con anclas a Catálogo, Stand creativo y Contacto.
2. Catálogo de **24 fichas** agrupadas en Indumentaria, Bazar y Oficina / Empresariales. Agregá un filtro «Todo» y uno por familia. Cada ficha muestra nombre, imagen ilustrativa si está disponible y la aclaración pertinente. Ubicá «Consultar» y «Agregar a mi consulta» sin saturar la tarjeta. En las fichas correspondientes, enlazá la guía de talles.
3. Stand creativo como sección propia con imágenes del catálogo y botón «Consultar por mi evento». La personalización sucede durante el evento. Usá una consulta específica que sugiera incluir fecha, localidad y cantidad aproximada de invitados.
4. Preguntas frecuentes y guía de talles. Hacé visibles las modalidades minorista y mayorista y usá acordeones accesibles para el detalle. Conservá las dos propuestas iniciales si el cliente no tiene un diseño definido, las dos rondas de cambios incluidas sobre la propuesta elegida, el costo extra desde el tercer cambio, la seña para diseño desde cero y antes de recibir renders, la condición de talles desde 2XL, el PNG transparente a 300 DPI como formato preferido, la aclaración sobre calidad de archivos y la revisión del diseño antes de autorizar la impresión. Verificá ambos cuadros de talles contra el PDF.
5. Cierre «¿Tenés otra idea?» con enlace a WhatsApp y datos de Carla e Instagram. En mobile, coordiná los puntos de acceso para mantener los botones y el contenido libres de superposiciones.

### 3. Hacé que WhatsApp cumpla dos funciones

**Consulta rápida.** Desde una ficha, abrí un mensaje prellenado con el nombre exacto del producto. Ejemplo: «Hola, Carla. Vi la remera de algodón en el catálogo de Proyecto X. ¿Me pasás opciones y presupuesto para personalizarla?». Prepará textos distintos para el contacto general y el servicio de stand.

**Cotización de varios productos.** Implementá «Mi consulta», una lista liviana para quien combina productos en un mismo pedido. Usá un botón con contador y un panel accesible. Permití ajustar cantidades aproximadas, quitar ítems y dejar una observación breve opcional. Al pulsar «Pedir cotización por WhatsApp», generá un mensaje legible con cada producto y cantidad e incorporá la observación si existe. El visitante revisa el mensaje y decide si lo envía. Usá el estado de lista vacía para devolverlo al catálogo. Si persistís la selección, guardá solo IDs y cantidades en `localStorage`, tolerá datos inválidos y mantené funcional la consulta directa si el almacenamiento está bloqueado. Si el texto vuelve impráctico el enlace, ofrecé «Copiar consulta» y «Abrir WhatsApp» sin truncar los datos.

Centralizá contacto y generación de enlaces. Para texto dinámico, usá `https://wa.me/5493516885451?text=...` y codificá el mensaje una sola vez. El número se normalizó desde el PDF con el formato de WhatsApp para Argentina. Conservá `https://wa.link/77pgtq`, el enlace exacto embebido en el PDF, como referencia o acceso general. Contrastá ambos destinos si el entorno lo permite y dejá indicada cualquier comprobación pendiente. Durante las pruebas verificá el enlace y el contenido del mensaje sin enviarlo. El alcance del sitio termina al abrir WhatsApp. Mantené el sitio estático, sin cuentas, checkout, pasarela, inventario, base de datos ni API de mensajería.

### 4. Implementá en este orden y mantené el contexto acotado

1. **Datos y activos.** Creá una fuente tipada para productos, categorías, guía y contacto. Guardá página de origen si ayuda a verificar los datos. Organizá los recursos por producto y contrastá los 24 nombres, las 24 fichas y las dos tablas.
2. **Landing y dirección visual.** Implementá la página en Astro estático, con componentes ligeros, CSS y TypeScript del lado cliente donde haya interacción. Terminá primero la portada en mobile y desktop, luego el catálogo y el stand. Usá unas pocas variables CSS para color, tipografía, espaciado y movimiento. Dejá las imágenes principales visibles desde el HTML.
3. **Interacciones y refinamiento.** Conectá filtros, consulta rápida, panel y CTA de stand. Agregá animación después de que el flujo básico funcione. Usá HTML nativo donde alcance, por ejemplo `dialog` y `details`. Mantené las consultas directas como enlaces para que funcionen sin JavaScript.
4. **Prueba y entrega.** Revisá el proyecto funcionando en un navegador, corregí defectos, ejecutá el chequeo de tipos y compilá. Documentá cómo mantener el catálogo y preparar la demo de Vercel.

Trabajá con una sola sesión por defecto. Usá comandos locales para extraer, convertir, probar y localizar problemas. Reutilizá la fuente tipada durante la implementación y limitá cada relectura del PDF a las páginas necesarias para resolver dudas. Cuando el plan ya esté claro, dedicá la salida a avances y bloqueos concretos. Un resumen final con evidencias alcanza.

### 5. Cerrá con pruebas reales y una demo lista para Vercel

- Corré `npm run check` y `npm run build` con scripts definidos y lockfile. Indicá en el README la versión de Node compatible, `npm ci`, `npm run dev` y `npm run preview`. Para Vercel, preset Astro, build estático y salida `dist` con detección automática como opción principal. Usá las dependencias mínimas y las versiones compatibles que puedas verificar.
- Probá en navegador a 360, 390, 768 y 1440 px, con foco especial en portada, catálogo y panel de consulta. Revisá scroll horizontal, recortes, superposiciones y legibilidad. Verificá navegación por teclado, foco visible, cierre del panel con Esc, devolución del foco, anuncios de cambios de cantidad y movimiento reducido.
- Probá los tres filtros, las 24 fichas, ambas tablas y la cotización con productos de distintas categorías. Comprobá lista vacía, actualización, eliminación y recarga si hay persistencia. Decodificá los enlaces y verificá acentos, saltos de línea, nombres y cantidades. Inspeccioná que general, producto y evento abran el canal correcto.
- Optimizá imágenes con el pipeline de Astro donde aplique, dimensiones explícitas, tamaños responsivos y carga diferida bajo el primer pantallazo. Usá títulos y metadatos coherentes, una imagen Open Graph propia y mantené la demo con `noindex` hasta decidir su publicación comercial. Si podés medir rendimiento o accesibilidad, reportá resultados reales y corregí las regresiones visibles.
- Prepará una demo en un proyecto separado de Vercel o en una rama Preview de un proyecto de prueba existente. Vercel clasifica el primer despliegue de un proyecto nuevo como Production. Usá únicamente el dominio de prueba y documentá el paso de deploy. Ejecutá el deploy solo si el usuario lo autorizó y hay un destino configurado. Si falta acceso, entregá el build local y los pasos precisos de importación.
- En el cierre, indicá qué queda listo, cómo probarlo, qué comprobaste en vivo y qué quedó pendiente. Entregá la URL de prueba únicamente si la pudiste verificar.

[Astro en Vercel](https://docs.astro.build/en/guides/deploy/vercel/) · [Entornos de Vercel](https://vercel.com/docs/deployments/environments) · [Enlaces de WhatsApp](https://faq.whatsapp.com/5913398998672934/) · [Formato internacional de WhatsApp](https://faq.whatsapp.com/640432094208718/)
