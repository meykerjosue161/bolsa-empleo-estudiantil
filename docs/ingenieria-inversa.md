# Ingeniería inversa · Computrabajo Venezuela (`ve.computrabajo.com`)[cite: 1]

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- **Etiquetas semánticas visibles y faltantes:** En las capturas de `Elements` se identifican `<header id="header_menu">` y `<main>` (además de etiquetas `<script>` y `<input type="hidden">`), mientras que no se evidencian de forma clara etiquetas semánticas como `<nav>`, `<article>` o `<aside>` para separar navegación, cada tarjeta de oferta y el detalle lateral.
- **Organización del layout (dos columnas y filtros):** A nivel visual y estructural en `/trabajo-de-vendedor`, se presentan la barra de búsqueda, una fila de filtros (*Ordenar, Fecha, Lugar de trabajo, Experiencia, Salario, Jornada, Contrato, Discapacidad*) y una distribución en dos columnas (listado a la izquierda y detalle a la derecha); el valor exacto de `Flexbox` o `Grid` del contenedor principal no queda visible en estas capturas y debe verificarse en `Computed` al recrear la vista.
- **Campos ocultos y plantilla de URL:** En el DOM aparecen campos `<input type="hidden">` con parámetros del portal y la plantilla `https://oferta.computrabajo.com/offer/{0}/{1}/{2}`.
- **Elementos al cierre del DOM:** Cerca del cierre del documento se observan múltiples `<script id="charset">`, el cierre de `</body>` y un `<iframe>` oculto (`display: none`) hacia `cm.g.doubleclick.net/partnerpixels`.

![Estructura general, header, main y estilos base](./img/1.jfif)
![Datos estructurados, consentimiento y regla CSS](./img/5.jfif)
![Cierre del DOM, scripts charset e iframe oculto](./img/6.jfif)

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | Azul oscuro institucional en acciones (*Crear CV*, *Postularme*) y borde resaltado en la oferta activa[cite: 2, 5, 6] |
| Color de fondo | Fondos claros (`#F6F8FF` y blanco) con acento amarillo en *Crear alerta*[cite: 5] |
| Tipografía de títulos | Fuentes precargadas `.woff2` (`CTFont_xs.woff2`, `ct_regular_font.woff2`, `ct_bold_font.woff2`)[cite: 1] |
| Tipografía de texto | Familia tipográfica del sitio con suavizado de fuentes (`-webkit-font-smoothing: antialiased`)[cite: 2] |
| Tamaño base del texto | `html` con `font-size: 62.5%` y `body` con `font-size: 100%`[cite: 5] |
| Espaciado típico | Reset global con `* { box-sizing: border-box; margin: 0; padding: 0; }` y espaciados compactos en tarjetas/filtros[cite: 2, 5] |
| Radio de bordes | Bordes redondeados suaves en botones, buscador, tarjetas y panel de detalle[cite: 5, 6] |

- **Hallazgo 5 — Reset global y base escalada (`62.5%`):** El uso de `font-size: 62.5%` en `html` facilita calcular medidas relativas, aunque exige cuidar la consistencia en `body` y componentes[cite: 5].
- **Hallazgo 6 — Regla `@property --angle` y precarga `.woff2`:** Se observan definiciones CSS modernas como `@property --angle` (`syntax: "<angle>"`) y fuentes `.woff2`[cite: 1, 3].

## 3. Red (pestaña Network → Fetch/XHR)

- **Peticiones al cargar y URLs/endpoints observados:** En `/trabajo-de-vendedor` (`2.jfif`) aparecen peticiones con estados `200` y `204` (`xhr`, `fetch`, `script`) y bloqueos (`(blocked:...)`), incluyendo `_menuitems?responsive=true`, `j?ipo=7&iapo=1`, `collect?rcb=15&frm=0&apvc=...`, `search`, `event?s=6428298&idclient=...`, `sodar?...`, `recordConsoleEvents.js`, `gpt` y `partnerpixels?...`[cite: 6]. En la portada pública (`3.jfif`) aparecen `geticonquerysuggest` (`xhr`, `200`), `video_public_landing.mp4` (`206`), `blog-girl.webp`, `sprite_countries.png` y SVGs[cite: 7].
- **Formato de datos (JSON):** En `2.jfif` y `3.jfif` se ven llamadas `xhr`/`fetch` (`_menuitems`, `search`, `event`, `geticonquerysuggest`), pero no se abrió la pestaña `Response`/`Preview` en la captura para copiar un JSON real del sitio[cite: 6, 7]. Para nuestro clon estudiantil definiremos respuestas JSON estructuradas con los campos de cada vacante y el puntaje de coincidencia por habilidades[cite: 1].
- **Qué pasa al filtrar o buscar:** En la captura actual de `Network` (`2.jfif`) no quedó registrado el antes y después de aplicar un filtro o búsqueda[cite: 6]; queda pendiente capturar una acción de filtrado/búsqueda en `Fetch/XHR` para verificar si dispara peticiones nuevas o actualiza el hash/vista[cite: 5, 6].

![Peticiones de red y oferta activa](./img/2.jfif)[cite: 6, 10]
![Portada pública, cookies y recursos cargados](./img/3.jfif)[cite: 7, 10]

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)? En la vista de resultados (`/trabajo-de-vendedor`) se observa el hash `#5991CA3F02E2CEE061373E686DCF3405` asociado a la oferta seleccionada, sin parámetros de consulta (`?`) visibles en esa captura[cite: 2, 5].

- ¿Qué guarda en cookies y localStorage? En las capturas enviadas no se abrió la pestaña `Application` (`Cookies` / `Local Storage`), por lo que no se listan aquí claves o valores exactos de almacenamiento local; sí se aprecian indicios de gestión de consentimiento de cookies (aviso de cookies en la portada y `cookie-consent.bundle.min.js`)[cite: 3, 7, 12]. Para nuestro clon estudiantil usaremos parámetros/hash claros y estado en cliente limpio y legible para el ranking de habilidades[cite: 1].

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original (Móvil / Escritorio) | Mi versión |[cite: 13]
| --- | --- | --- |
| Rendimiento | 63 / 79 | Pendiente (Sprint 1) |
| Accesibilidad | 89 / 85 | Pendiente (Sprint 1) |
| Buenas prácticas | 73 / 73 | Pendiente (Sprint 1) |
| SEO | 100 / 100 | Pendiente (Sprint 1) |

![Lighthouse Móvil](./img/mobile%201.JPG)
![Lighthouse Escritorio](./img/Desktop%201.JPG)

## 6. Hallazgos

| # | Hallazgo | Captura |[cite: 14]
| --- | --- | --- |
| 1 | Vista de resultados en dos columnas (`/trabajo-de-vendedor`) con buscador, fila de filtros, listado a la izquierda y panel de detalle a la derecha, identificando `<header id="header_menu">` y `<main>`[cite: 2, 5]. | `![Estructura general](./img/1.jfif)`[cite: 5, 10] |
| 2 | Presencia de múltiples `<input type="hidden">` con parámetros del portal y la plantilla de URL `https://oferta.computrabajo.com/offer/{0}/{1}/{2}`[cite: 2, 5]. | `![Estructura general](./img/1.jfif)`[cite: 2, 10] |
| 3 | Uso de reset global (`* { box-sizing: border-box; margin: 0; padding: 0; }`) y base tipográfica `html { font-size: 62.5%; }` con `body { font-size: 100%; }`[cite: 2, 5]. | `![Estilos base y bundles](./img/4.jfif)`[cite: 2, 10] |
| 4 | Carga de bundles JavaScript minificados con atributo `defer` (`jquery.bundle.min.js`, `site.layout.bundle.min.js`, `searchbox.bundle.min.js`, `offerssplitgrid.bundle.min.js`, `offerssplitgrid.apply.bundle.min.js`, `hide.offer.bundle.min.js` y `cookie-consent.bundle.min.js`)[cite: 2, 3]. | `![Bundles con defer](./img/4.jfif)`[cite: 2, 10] |
| 5 | Inclusión de `<script type="application/ld+json">`, referencia a `accounts.google.com/gsi/client` y regla CSS `@property --angle` (`syntax: "<angle>"`)[cite: 3]. | `![Datos estructurados y estilos](./img/5.jfif)`[cite: 3, 10] |
| 6 | Al cierre del documento se observan múltiples etiquetas `<script id="charset">`, cierre de `</body>` y un `<iframe>` oculto (`display: none`) hacia `cm.g.doubleclick.net/partnerpixels`[cite: 4]. | `![Cierre del DOM e iframe](./img/6.jfif)`[cite: 4, 10] |
| 7 | En `Network` sobre `/trabajo-de-vendedor` se registran peticiones `200` y `204` (`xhr`, `fetch`, `script`) y bloqueos (`_menuitems?responsive=true`, `j?ipo=7&iapo=1`, `collect?...`, `search`, `event?...`, `sodar?...`, `recordConsoleEvents.js`, `gpt`, `partnerpixels?...`)[cite: 6]. | `![Red en vista de ofertas](./img/2.jfif)`[cite: 6, 10] |
| 8 | En la portada pública (`ve.computrabajo.com`) se muestra el banner de cookies y en `Network` cargan recursos como `video_public_landing.mp4` (`206`), `geticonquerysuggest` (`200`), `blog-girl.webp`, `sprite_countries.png` y SVGs[cite: 7]. | `![Portada y recursos de red](./img/3.jfif)`[cite: 7, 10] |
| 9 | Selección de vacante por hash en la URL (`#5991CA3F02E2CEE061373E686DCF3405`) actualizando la oferta mostrada sin perder la vista de resultados[cite: 5]. | `![Hash de vacante activa](./img/1.jfif)`[cite: 5, 10] |
| 10 | Auditoría Lighthouse con puntajes en Móvil (**63** Rendimiento, **89** Accesibilidad, **73** Buenas prácticas, **100** SEO) y Escritorio (**79** Rendimiento, **85** Accesibilidad, **73** Buenas prácticas, **100** SEO)[cite: 1]. | `![Lighthouse Móvil](./img/mobile%201.JPG)` y `![Lighthouse Escritorio](./img/Desktop%201.JPG)`[cite: 1, 10] |

## 7. Tres mejoras que hice en mi versión (H1.3)

1.Acceso directo sin login ni fricción en el flujo principal:** En el sitio de referencia la experiencia se apoya en flujos y pantallas orientadas a cuenta/acceso; en **Consigue Labor ¡Ya!** el estudiante puede explorar vacantes y pasantías, filtrar por habilidad o modalidad, ver el detalle y postularse de inmediato con persistencia en `localStorage`[cite: 4, 6].

2.Ranking y filtrado centrado en habilidades estudiantiles:** Se prioriza la selección de habilidades (`Excel`, `Python`, `HTML/CSS`, `Atención al cliente`, `Trabajo en equipo`, `SQL`, `Comunicación`, `Inglés`) con cálculo de coincidencia (`% match`) en lugar de saturar la vista con elementos distractores[cite: 5, 6].

3.Rendimiento, semántica y diseño adaptable (`375 px` y `1280 px`) con código propio:** Construida desde cero con HTML, CSS y JavaScript puro, logrando una interfaz limpia en móvil y escritorio y puntajes altos en Lighthouse (`Performance: 100`, `Accessibility: 100`, `Best Practices: 96`, `SEO: 90` en Mobile)[cite: 4, 6].


## 9. Comparativa de Lighthouse: Antes vs. Después

## Comparativa de Lighthouse: Antes vs. Después

| Categoría | Antes — Mobile (Computrabajo VE) | Antes — Desktop (Computrabajo VE) | Después — Mobile (`localhost:5500`) | Después — Desktop (`localhost:5500`) |
| :--- | :---: | :---: | :---: | :---: |
| **Performance** | `63` | `79` | `100` | `[100]` |
| **Accessibility** | `89` | `85` | `100` | `[100]` |
| **Best Practices** | `73` | `73` | `96` | `[96]` |
| **SEO** | `100` | `100` | `90` | `[90]` |

### Capturas de evidencia

![Lighthouse antes - Mobile](img/mobile%201.JPG)

![Lighthouse antes - Desktop](img/Desktop%201.JPG)

![Lighthouse después - Mobile](img/lighthouse-despues-mobile.png.JPG)

![Lighthouse después - Desktop](img/lighthouse-despues-desktop.png.JPG)