# Aurea — Red de Salud Estética

Web estática (HTML + CSS + JavaScript, sin frameworks ni compilación) para un **portal de entrada** de salud estética enfocado en **Bolivia y Sudamérica**: los profesionales de la red están ubicados en Bolivia y los pacientes pueden estar en Bolivia o en cualquier país de Sudamérica. El paciente descubre en lenguaje sencillo qué tratamiento necesita, contacta con una **central** y esta le **asigna un profesional cualificado** según el tratamiento y su ciudad y país. No representa a ninguna clínica ni consulta concreta.

## Cómo funciona el portal

1. **Descubrir**: el paciente explora las 6 áreas (`especialidades.html`) y el catálogo de 20 tratamientos (`tratamientos.html`), con explicaciones sin tecnicismos.
2. **Conocer a los profesionales**: en `nosotros.html#profesionales` (y con 3 destacados en el inicio) se muestran los especialistas de la red con su área, ciudad, **formación** y **experiencia**.
3. **Solicitar**: desde la ficha de un tratamiento (modal) pulsa «Solicitar un profesional». Ese botón lleva a `contacto.html?interes=<categoría>&tratamiento=<nombre>#reservar`, donde el formulario preselecciona el área y escribe el tratamiento en el mensaje.
4. **Orientar y asignar**: la central recibe la solicitud con la ciudad y país (`ubicacion`), orienta al paciente y le pone en contacto con el especialista adecuado de la red en Bolivia (consulta presencial si está en Bolivia o por videollamada si está en otro país de Sudamérica).

## Cómo verla

- Abre `index.html` directamente en el navegador, o
- Sirve la carpeta con cualquier servidor estático:

```bash
npx serve .
# o
python -m http.server 8080
```

## Estructura

```
.
├── index.html            Inicio: propuesta de valor, cómo funciona y acceso al catálogo
├── especialidades.html   Las 6 áreas de especialización + método de trabajo
├── tratamientos.html     Catálogo de 20 tratamientos con filtros y fichas (modal)
├── nosotros.html         Historia, valores, profesionales (formación y experiencia) y selección de especialistas
├── contacto.html         Formulario de orientación, datos de la central y cobertura
├── css/
│   └── styles.css        Todo el sistema de diseño y el responsive
├── js/
│   └── main.js           Menú móvil, filtros, modal, slider, formulario y animaciones
└── assets/
    ├── favicon.svg
    └── img/
        └── placeholder.svg   Imagen de reserva si una foto externa falla
```

La cabecera y el pie se repiten en cada página a propósito, para que funcione en cualquier hosting estático y sea indexable sin JavaScript.

## Colores

La paleta se controla desde las variables de `:root` al principio de `css/styles.css`:

| Variable | Valor | Uso |
|---|---|---|
| `--ivory` | `#faf7f2` | Fondo general (marfil) |
| `--sand` / `--sand-deep` | `#f1eae0` / `#e8ddcd` | Secciones y fondos secundarios |
| `--ink` / `--ink-soft` / `--muted` | `#1c2a36` / `#46535e` / `#5f6b75` | Textos (azul tinta) |
| `--accent` | `#2f5d7c` | Acento principal (azul petróleo) |
| `--accent-dark` | `#1f4763` | Acento oscuro para textos pequeños y hovers |
| `--accent-light` | `#b9d2e4` | Acento claro sobre fondos oscuros |
| `--charcoal` | `#14212d` | Bandas oscuras (CTA y pie) |

Cambia solo esos valores para adaptar la web a otra marca; el resto del CSS usa las variables.

## Qué cambiar antes de publicar

### 1. Marca y datos de la central

Busca y reemplaza en los 5 archivos HTML:

- `Aurea` → nombre real de la marca
- `Red de Salud Estética` → descriptor (`Red de salud estética` en la cabecera y el pie)
- `+591 712 34567` → teléfono real de la central en Bolivia (aparece también en `tel:+59171234567` y en el JSON-LD de Inicio)
- `+591 762 54867` → número real de WhatsApp (aparece en el texto «WhatsApp: …» de `contacto.html` y en los enlaces `wa.me/59176254867` de las 5 páginas)
- `hola@aureaestetica.bo` → email real
- `aureaestetica.bo` → dominio real (metadatos y JSON-LD de Inicio)
- `Atención en Bolivia y Sudamérica` → cobertura real (es un texto de ejemplo: ajústalo a los países donde queráis atender)

El horario de la central está en `contacto.html` (bloque «Horario») y en el pie de todas las páginas (hora de Bolivia). Las cifras de la red («+40 profesionales», «24 h», etc.), los textos de cobertura y los países del `areaServed` del JSON-LD son de ejemplo: cámbialos por datos reales. Si finalmente solo atendéis Bolivia, elimina de `index.html` los países distintos de Bolivia y ajusta la sección «Cobertura» de `contacto.html`.

> No hay dirección física ni mapa a propósito: el modelo es de central que asigna profesionales, no de clínica con local propio. Los profesionales están en Bolivia y se atiende a pacientes de toda Sudamérica (presencial en Bolivia u online). Si en el futuro quisieras mostrar una sede, añádela en `contacto.html` y actualiza el JSON-LD de `index.html`.

### 2. Fotos

Las imágenes se cargan desde Unsplash y Pexels mediante enlaces externos. Para usar fotos propias:

1. Guarda tus imágenes en `assets/img/`.
2. Sustituye el `src` de cada `<img>`.
3. Ajusta el `alt` para que describa la foto.

Si una imagen externa falla, se muestra automáticamente `assets/img/placeholder.svg`. Para uso profesional se recomienda alojar las fotos localmente (más rápido y sin depender de terceros).

### 3. Textos y tratamientos

- Los tratamientos están en `tratamientos.html`. Cada tarjeta es un `<article class="treatment-card">` con atributos `data-*` que alimentan el modal y el formulario:
  - `data-category` → filtro y opción preseleccionada en el formulario (`medicina-estetica`, `dermatologia`, `cirugia`, `capilar`, `nutricion`, `aparatologia`)
  - `data-cat-label`, `data-name`, `data-duration`
  - `data-desc` → descripción en lenguaje llano
  - `data-benefits` → lista separada por `|`
  - `data-recovery` → qué esperar después
- Para añadir un tratamiento, copia una tarjeta y cambia estos datos. El contador, los filtros y el enlace del modal se actualizan solos.
- Los enlaces con `?filtro=...` (por ejemplo `tratamientos.html?filtro=cirugia`) abren el catálogo ya filtrado.
- El botón «Solicitar un profesional» del modal (`#modalCta`) construye la URL de contacto con `?interes=...&tratamiento=...`; el formulario lee esos parámetros al cargar `contacto.html`.

### 4. Profesionales de la red

Los perfiles de profesionales son **contenido de ejemplo**: los nombres, las fotos, las titulaciones, los años de experiencia y las ciudades son ficticios y deben sustituirse por los profesionales reales de la red. Aparecen en:

- `nosotros.html` → sección `#profesionales` (6 perfiles, uno por cada área).
- `index.html` → sección `#profesionales` (3 perfiles destacados; el botón enlaza a la sección completa de `nosotros.html`).

Cada tarjeta es un `<article class="pro-card">` con:

- **Foto** (`.pro-photo img`): retrato del profesional (usa una foto propia en `assets/img/` o una URL externa).
- **Área y ciudad** (`.pro-area`), por ejemplo «Medicina estética · La Paz».
- **Nombre y titulación** (`.pro-name`): «Dra. …», «Dr. …» o «Lic. …».
- **Formación y experiencia** (`<dl class="pro-details">`): dos bloques con `<dt>` («Formación» / «Experiencia») y `<dd>` (el detalle).

Para añadir o quitar profesionales, copia o elimina una tarjeta. El grid (`.pro-grid`) muestra 3 columnas en escritorio, 2 en tablet y 1 en móvil. Si cambias los destacados del inicio, recuerda mantener la coherencia con los de `nosotros.html` y con los `alt` de las fotos.

### 5. Formulario de contacto

El formulario de `contacto.html` valida en el navegador y muestra un mensaje de éxito, pero **no envía nada** (es una demo). Para recibir solicitudes:

- **Formspree**: crea un formulario y añade `action="https://formspree.io/f/TU_ID" method="POST"` al `<form id="contactForm">`, y elimina el `event.preventDefault()` del bloque del formulario en `js/main.js`.
- **Netlify Forms**: añade `netlify` y `name="contacto"` al `<form>` (si publicas en Netlify).
- **Tu API**: envía los datos con `fetch` dentro del `submit` de `js/main.js`.

Campos actuales: `nombre`, `email`, `telefono`, `ubicacion` (ciudad y país, obligatorio), `interes`, `mensaje`, `privacidad`. La `ubicacion` es la que permite saber si el paciente está en Bolivia (consulta presencial) o en otro país de Sudamérica (consulta online).

### 6. Páginas legales

Los enlaces «Aviso legal», «Política de privacidad» y «Cookies» del pie apuntan a `#`. Crea esas páginas y actualiza los enlaces antes de publicar, revisando la normativa de protección de datos y comercio electrónico aplicable en Bolivia y en los países de Sudamérica donde captes pacientes.

## Accesibilidad y SEO

- HTML semántico, `lang="es"`, un solo `<h1>` por página y jerarquía de encabezados correcta.
- Enlace «Saltar al contenido», foco visible, menú y modal navegables con teclado (Escape, trampa de foco).
- Contraste de color revisado (Lighthouse 100 en accesibilidad en las 5 páginas).
- Metadatos `title`, `description` y Open Graph por página; datos estructurados `Organization` en Inicio con `areaServed` para Bolivia y los países de Sudamérica.
- Respeta `prefers-reduced-motion` (desactiva animaciones).
- Lighthouse: 100 en Accesibilidad, Buenas prácticas y SEO en las cinco páginas.

## Publicar

Al ser estática, puedes subir la carpeta tal cual a:

- **Netlify / Vercel / Cloudflare Pages**: arrastra la carpeta o conecta el repositorio.
- **GitHub Pages**: sube los archivos a la rama `gh-pages`.
- **Cualquier hosting con FTP**: copia el contenido a la raíz pública.

No requiere variables de entorno ni proceso de build.
