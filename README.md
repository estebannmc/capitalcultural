# Capital Cultural · rediseño

Rediseño de **[Capital Cultural](https://www.santafeciudad.gov.ar/capitalcultural/)**, el sitio de la Secretaría de Cultura de la Municipalidad de Santa Fe.

## El sitio

| | |
|---|---|
| **Plataforma** | WordPress, en subcarpeta `/capitalcultural/` |
| **Tema** | Astra 4.13.1 (Brainstorm Force) |
| **Maquetador** | Elementor Free — sin Theme Builder, que es de Pro |
| **Escala** | 510 páginas, no todas publicadas ni visibles |
| **Acceso** | Admin de WordPress. **Sin acceso al servidor**: todo se instala por ZIP desde el panel |

Que Elementor sea Free define el reparto: **Astra renderiza header, footer, archivos de agenda, entradas y búsqueda**, así que la mayor parte del sitio se rediseña por child theme. Elementor sólo manda dentro de las páginas armadas con él.

## El rediseño

Aplica la identidad SF 2026 —Brandbook V1.0, febrero 2026— con el material **GlassMorph** que ya se usa en otros proyectos del estudio.

Decisiones tomadas:

- **Paleta cerrada**: Azul 01 `#002751`, celeste `#57b8e9`, la submarca Cultura en rojo `#e63312` o naranja `#fca100` y los neutros. El verde institucional se abandonó por decisión política: Verde 01, Verde 02, Azul 02 y amarillo quedan fuera y no se declaran como tokens.
- **Tema claro únicamente.** El Brandbook no contempla modo oscuro.
- **Todo lo de marca se inclina 15° a la derecha**: el lockup, el remate de barras, el marcador de los títulos, el barrido de los botones y el degradé celeste → azul.
- **Accesibilidad AA como piso**, no como aspiración: es un sitio de gobierno y le aplica la Ley 26.653 y la ODA 1.0 de ONTI. Los contrastes están medidos, no estimados.

## Contenido del repositorio

| Archivo | Qué es |
|---|---|
| `docs/plan-glassmorph.md` | El plan completo: 8 fases, 28–36 días hábiles, riesgos y decisiones |
| `docs/design-tokens.css` | Tokens de marca y material GlassMorph, listos para encolar en el child theme |
| `docs/barras.svg` | El remate de ocho barras, partial para el child theme |
| `docs/sistema-visual.html` | El sistema visual completo, navegable. Abrilo en cualquier navegador |
| `docs/sistema-visual.pdf` | Lo mismo en PDF, 10 páginas A4, para compartir o imprimir |
| `marca/logoFooter.svg` | La marca completa para fondo oscuro: bloque SF calado + escudo. Es el asset oficial, sin tocar |
| `marca/SF_Brandbook_V2_*.pdf` | Manual de marca (67 páginas normativas) |
| `marca/SF_paleta_cromática.pdf` | Ficha cromática 02.4 |
| `sitio-actual/cssAdicionalCCAstra.css` | El CSS adicional que hoy está cargado en Astra (*Personalizar → CSS adicional*) |
| `sitio-actual/botonesCC.js` | Script que posiciona la barra de los botones `.cb-btn` según el texto |
| `sitio-actual/header.html` · `footer.html` | El HTML de los bloques de Ultimate Addons que arman la cabecera y el pie |
| `sitio-nuevo/header.html` | **El header nuevo**, liquid glass: se pega entero en el widget HTML del bloque de header de UAE, en lugar de `sitio-actual/header.html` |
| `docs/header-glass.html` | Vista previa del header nuevo sobre una página de prueba. Abrilo en cualquier navegador |
| `sitio-actual/pluginsCC.txt` | Plugins instalados en el WordPress, con versión; los marcados *¿es necesario?* están en revisión |
| `sitio-actual/paginasUtilCC.docx` | Listado de páginas del sitio |
| `sitio-actual/capitalcultural.WordPress.2026-10-22.xml` | Export de las páginas del WordPress (*Herramientas → Exportar*), con los datos de Elementor. De acá salen los textos e imágenes de las páginas nuevas |
| `sitio-nuevo/huellas-de-mi-ciudad.html` | **Huellas de mi Ciudad**: texto y los tres recorridos (Marcas, Memorias Feministas, Patrimonio). Widget HTML entero |
| `sitio-nuevo/marcas-de-la-memoria.html` | **Marcas de la Memoria** con la marca de José “Pepe” Serra adentro: texto, foto y audio, en el ancla `#jose-pepe-serra` |
| `sitio-nuevo/memorias-urbanas-feministas.html` | **Memorias Urbanas Feministas**: las 13 baldosas en orden cronológico, con tarjeta a cada ficha |
| `sitio-nuevo/centro-cultural-municipal.html` | **Centro Cultural Municipal**: texto, los dos espacios (Biblioteca Muttis y Fotogalería) y el shortcode `[ccmunicipal]` con 50 px abajo. Widget HTML entero |
| `sitio-nuevo/biblioteca-muttis.html` | **Biblioteca Profesor Enrique Muttis**: texto, botón al catálogo, datos de visita, servicios, cómo asociarse, colección e historia, con datos estructurados `Library` de schema.org. Widget HTML entero |
| `sitio-nuevo/anfiteatro.html` | **Anfiteatro Municipal Juan de Garay**: texto, los dos accesos (Teatro en el Anfi y Capacitaciones 4x4), datos de visita con la foto aérea, las seis características del espacio y autoridades, con datos estructurados `PerformingArtsTheater`. Widget HTML entero |
| `sitio-nuevo/mercado-progreso.html` | **Mercado Progreso**: presentación, las cuatro propuestas, la programación con el shortcode `[mercadoprogreso]`, datos de visita con la foto del patio, historia y autoridades, con datos estructurados `EventVenue`. Widget HTML entero |
| `sitio-nuevo/aniversario-mercado-progreso.html` | **Aniversario del Mercado Progreso** (101 años, 01/02/2026): texto, datos de la fiesta con la foto del patio, los 20 emprendimientos y los cuatro locales gastronómicos con logo, con datos estructurados `Event`. Widget HTML entero |
| `sitio-nuevo/fichas-memorias-feministas.html` | El código de las 13 fichas de baldosas, con *Copiar código* y vista previa. Abrilo en el navegador |
| `sitio-nuevo/festival-disena-comun.html` | **Festival Diseña, bloque común**: Encode Sans variable (única tipografía), estilos `.fd`, menú de la sección e íconos. Primer widget HTML de las cuatro páginas |
| `sitio-nuevo/festival-disena-inicio.html` | **Festival Diseña, inicio**: hero con la foto en tamaño 1536, cifras, ciclo en cinco pasos, galería en mosaico con visor y video que carga YouTube al tocar play |
| `sitio-nuevo/festival-disena-trayectoria.html` | **Festival Diseña, Historia y Trayectoria**: datos clave, línea de hitos, rubros, herramientas de apoyo y Expresiva |
| `sitio-nuevo/festival-disena-formaciones.html` | **Festival Diseña, Formaciones**: ciclo en curso, archivo de clínicas plegado por año y los 15 disertantes con iniciales y CV en ventana |
| `sitio-nuevo/festival-disena-docs.html` | **Festival Diseña, Documentación Oficial**: las 220 marcas seleccionadas con buscador y los siete PDF |

### Huellas de mi Ciudad: lo que queda a mano

- **La página vieja de José “Pepe” Serra** (`/marcas-de-la-memoria/jose-pepe-serra/`, página 20751) sigue publicada, pero ya nada la enlaza. Para no dejar una URL huérfana, pasala a borrador y redirigila a `/huellas-de-mi-ciudad/marcas-de-la-memoria/#jose-pepe-serra`. Yoast SEO gratis no hace redirecciones: hace falta Yoast Premium o un plugin como *Redirection*.
- **Las 13 fichas de baldosas usan la plantilla de ancho completo de Redux**; las de Patrimonio, *Elementor ancho completo* (`elementor_header_footer`) con una sección de ancho por defecto. Con la de Redux la ficha se ensancha y cambia la proporción entre texto y foto. Antes de pegar el código, cambiarla en lote: *Páginas → tildar las 13 → Acciones en lote → Editar → Plantilla*.
- **Siete baldosas no tienen foto** en el sitio (Trata, Unidades básicas, Sindicalistas, Orígenes, Sociabilidad lésbica, Desocupadas y Guardianas). En el listado llevan el remate de barras sobre azul, chico y en la esquina inferior derecha; en la ficha van sólo con texto, a una columna.
- **Se corrigieron erratas** del texto publicado: *resstringia*, *pais*, *entre e las calles*, *serian*, *Paulo Freyre*, *éranos* y el guion de *“Basta” - La huelga*. El botón viejo decía *Pepe Sierra*: el nombre es Serra.

### Biblioteca Muttis: lo que queda a mano

- **El botón del catálogo apunta a `#`.** Cuando esté la URL del sistema de consulta, se cambia el `href` del `.cb-btn`.
- **Yoast** quedó cargado el 02/11/2026: ver *SEO cargado* más abajo.
- **La URL vieja `/capitalcultural/bibliotecamuttis/` da 404**, y con ella las páginas hijas (*Café y literatura*, *Cursos y talleres*…). Conviene redirigirla a `/centroculturalmunicipal/bibliotecamuttis/` con *Redirection* para no perder los enlaces que ya tenía.
- **Los datos de contacto vienen de la ficha de la Red de Bibliotecas** y no tienen correo. La Fotogalería publica otro horario (lunes a viernes de 8 a 20): confirmar cuál es el de la biblioteca antes de publicar. El horario también está en el JSON-LD del final del código, así que hay que cambiarlo en los dos lugares.
- **La dirección es Primera Junta 2451**, confirmada. Wikipedia y la Red de Bibliotecas todavía dicen Cortada Falucho 2450: el edificio da a las dos calles.
- **La historia del edificio** sale de la nota de UNO Santa Fe del 11/09/2020 sobre el acondicionamiento de la sala de las bóvedas, y la de Muttis, de Wikipedia. No se encontró año de construcción ni arquitecto del Banco Municipal.

### Anfiteatro: lo que queda a mano

- **Publicada el 02/11/2026**, como un solo widget HTML con `anfiteatro.html`, y con la foto ya en Medios (`2026/11/anfiteatro-juan-de-garay-aerea.jpg`, ID 33415). El escudo municipal se sacó: ya está en el header y el footer.
- **El correo no coincide.** La página publicada muestra `anfiteatro.juandegaray@santafeciudad.gov.ar` pero el enlace manda a `anfiteatrojuandegaray@gmail.com`. El código nuevo usa el institucional en los dos lados; confirmar que esa casilla existe y se lee antes de publicar. Si no, cambiarlo en el `mailto:`, en el texto y en el JSON-LD.
- **«Coordinador Teatro Municipal»** figura entre las autoridades del Anfiteatro. Se dejó tal cual; confirmar si es el cargo correcto o si falta la coordinación propia del Anfiteatro.
- **La foto** es `sitio-nuevo/img/anfiteatro-juan-de-garay-aerea.jpg` (880 × 660, 103 KB), un recorte de la aérea `SELECCIONADA-10A-120-cm-x-80-cm-300-ppp.jpg` con foco en gradas y escenario.
- **No usar la aérea original en la web.** Está en Medios (ID 33413) con 6300 × 9450 px y 31 MB, y WordPress no le generó ningún tamaño: cualquier página que la use carga los 31 MB enteros. Es un archivo para imprimir (120 × 80 cm a 300 ppp). Si se quiere tener en Medios para la web, subir una versión de 2560 px de lado mayor.
- **La foto aérea anterior** (`2021/06/anfiEdit.jpg`) **tiene marca de agua y no es nuestra.** Se sacó de la página nueva, pero sigue en Medios; conviene revisar si otra página la usa.
- **No hay horario de atención** en la página publicada, así que no se inventó. Si la boletería tiene uno, va como un `<div><dt>Horario</dt><dd>…</dd></div>` más en *Visitá el Anfiteatro*.
- **Se sacó el botón «Convocatorias vigentes»**, que llevaba fuera de Capital Cultural, a la página general de la Secretaría.
- **Cambios de texto:** *Ubicación* y *Accesibilidad* dejaron de ser tarjetas y pasaron a los datos de visita, donde se buscan. Se corrigieron *Caracteristicas* y *podo táctiles*, y los títulos van en minúscula (*Bajo tablas*, *Sobre tablas*) como en el resto del sitio.

### Mercado Progreso: lo que queda a mano

- **Publicada el 02/11/2026**, como un solo widget HTML con `mercado-progreso.html` (página 24705). Se borraron las otras tres secciones de Elementor: el texto, el contacto y la de autoridades con el escudo, que ya está en el header y el footer.
- **La programación** sale del plugin *Capital Cultural – Programación de Museos* con `[mercadoprogreso]`, el atajo de `[cc_programacion espacio="mercado-progreso"]`, en *Actividades en el Mercado Progreso*, debajo de las propuestas. El espacio todavía no tiene propuestas cargadas, así que muestra «No hay propuestas cargadas para este espacio.» hasta que se carguen en *Programación Cultural* con el espacio *Mercado Progreso*.
- **El widget quedó en la sección de los botones viejos**, que tenía 50 px de margen arriba. El CSS del archivo anula el margen y el relleno de su sección (`.elementor-section:has(#mp)`), así que entre las migas y el texto queda la misma distancia que en Centro Cultural Municipal.
- **La foto** es la del patio central de Federico Cairoli que ya estaba en Medios (`2021/04/04.Mercado_Progreso_-_Ph.Federico_Cairoli_low.jpg`, ID 12320, 1280 × 853), en su tamaño de 1024. No lleva crédito en la página, igual que las anteriores; si se quiere, va como `<figcaption>`.
- **Las fotos de Marcelo Pucci del centenario** (IDs 27980 y 27607) tienen la ñ de *Años* descompuesta en el nombre del archivo: la URL con la ñ normal da 404. Si se usan, copiar la URL desde Medios, no escribirla a mano.
- **No hay horario de atención** en la página publicada, así que no se inventó. Si lo hay, va como un `<div><dt>Horario</dt><dd>…</dd></div>` más en *Visitá el Mercado Progreso*.
- **Quedan cuatro propuestas**, en una grilla de 2 × 2 (una columna en celular): *Cine extranjero en la Red de Casas*, *Cine bajo las estrellas*, *Capacitaciones 4x4* y *Aniversario del Mercado Progreso*. Se sacaron *Teatro en el Mercado* 2025 y 2026, *Música en el Mercado*, *Espectáculos infantiles* y *Trotamundos*; sus páginas siguen publicadas, sólo no tienen botón.
- **Se sacó «Coordinador Teatro Municipal»** de las autoridades: no corresponde al Mercado.
- **Presentación e historia van separadas**, como en la Biblioteca Muttis: arriba qué es el Mercado hoy y abajo, antes de las autoridades, *Historia del Mercado Progreso*. Se sacaron *estratégicamente* y *actualmente*, y los nombres de los ciclos van en minúscula salvo el primer término (*Cine bajo las estrellas*).
- **La historia sale de la nota de El Litoral por el centenario** (31/01/2025, *El Mercado Progreso cumple 100 años: su historia y un misterio…*), que a su vez cita el libro *Inventario. 200 obras del patrimonio arquitectónico de Santa Fe*: la Ordenanza 2087 de 1922, la concesión a Luis Coll, la inauguración del 31/01/1925, las medidas, los puestos y el abandono. No se encontró arquitecto ni constructora.
- **Dos datos para confirmar.** La nota fecha la obra de Barletta en 2010 en el texto y en 2011 en una foto; se dejó 2011, como decía la página. La obra del escenario de 9 × 5 m figura «10 años más tarde, en la gestión de Emilio Jatón», sin año, así que va como «una década después».
- **La dirección es Balcarce 1635**, confirmada. La página vieja decía 1625; se corrigió en los datos de visita, el enlace al mapa, el JSON-LD y la meta descripción de Yoast.

### Aniversario del Mercado Progreso: lo que queda a mano

- **Publicada el 02/11/2026**, como un solo widget HTML con `aniversario-mercado-progreso.html` (página 26135, `/mercadoprogreso/anivermercado/`). Se borraron el texto, los dos títulos y las cuatro columnas de imágenes de Elementor.
- **El texto pasó a pasado**: la fiesta fue el domingo 1° de febrero de 2026, de 20 a 23 h, y la página decía «cumple» y «festeja». Se agregó un párrafo sobre la inauguración de 1925 (de la historia del Mercado) para llegar a las ~300 palabras que pide Yoast, y un enlace a la página del Mercado.
- **Los emprendimientos** van como lista de 20 nombres, y **la gastronomía** como cuatro tarjetas con el logo en tamaño 300 (IDs 27818 a 27821) y el nombre debajo: Diva, Cooking Crew, Brandon y Babylon Cerveza. Los logos llevan `alt` vacío porque el nombre ya está escrito.
- **La foto** es la del patio de Federico Cairoli (ID 12320), la misma que la página del Mercado: no hay fotos de la fiesta en Medios. Si aparecen, reemplazan a esta y a la imagen para redes.
- **El slug `anivermercado` no se tocó**, aunque Yoast pide la frase clave en él: cambiarlo rompe el botón y los enlaces que ya circularon.
- **Datos estructurados `Event`** con fecha, músicos, lugar y entrada gratuita.
- **La barra roja inclinada va sólo en la card *La celebración de los 101 años***: los otros títulos y la lista de emprendimientos van sin barra. Para que Yoast tenga la frase clave en un subtítulo, el de la lista es *Emprendimientos del aniversario del Mercado Progreso* (puntaje 95).

### SEO cargado: Centro Cultural, Biblioteca Muttis, Anfiteatro, Mercado Progreso y su Aniversario

Cargado en la caja de Yoast el 02/11/2026 y verificado en las páginas publicadas. En las tres primeras sólo se tocó Yoast; el Mercado Progreso y el Aniversario se cargaron junto con la página nueva.

| Página | Frase clave | Título SEO | Imagen para redes |
|---|---|---|---|
| Centro Cultural Municipal | `Centro Cultural Municipal` | `Centro Cultural Municipal \| Santa Fe` | Feria de la Fotogalería, de Marcelo Pucci (ID 31147) |
| Biblioteca Muttis | `Biblioteca Muttis` | `Biblioteca Municipal Profesor Enrique Muttis \| Santa Fe` | La fachada, `2024/09/BMuttis.jpg` (ID 24150) |
| Anfiteatro | `Anfiteatro Juan de Garay` | `Anfiteatro Municipal Juan de Garay \| Santa Fe` | La aérea recortada (ID 33415) |
| Mercado Progreso | `Mercado Progreso` | `Mercado Progreso, espacio cultural en Candioti \| Santa Fe` | El patio central, de Federico Cairoli (ID 12320) |
| Aniversario del Mercado Progreso | `Aniversario del Mercado Progreso` | `Aniversario del Mercado Progreso: 101 años \| Santa Fe` | El patio central, de Federico Cairoli (ID 12320); antes era el logo de Diva |

Meta descripciones:

- **Centro Cultural:** `Exposiciones, presentaciones de libros y talleres abiertos al público en el centro de Santa Fe. Reúne la Fotogalería y la Biblioteca Muttis.`
- **Biblioteca Muttis:** `Biblioteca pública municipal en Primera Junta 2451, Santa Fe. Consulta en sala, préstamo de libros a domicilio y prensa diaria. Horarios y cómo asociarse.`
- **Anfiteatro:** `Anfiteatro público en el Parque del Sur, Av. Presidente Illia 1100, Santa Fe. 1787 butacas, escenario renovado y sala bajo tablas para 70 personas.`
- **Mercado Progreso:** `El Mercado Progreso es el espacio cultural municipal de Barrio Candioti, en Balcarce 1635, Santa Fe: teatro, música, cine y títeres.`
- **Aniversario del Mercado Progreso:** `Aniversario del Mercado Progreso: 101 años festejados el 1° de febrero de 2026 con música en vivo, feria de diseño y gastronomía.`

### Festival Diseña: cómo se carga y lo que queda a mano

- **En cada una de las cuatro páginas** de `/festivaldisena/` hay cinco widgets HTML: header, menú, tarjetas e íconos, contenido y footer. El menú se reemplaza por `festival-disena-comun.html`, el de tarjetas e íconos se borra y el de contenido se reemplaza por el archivo de la página. Header y footer no se tocan.
- **El nombre es «Festival Diseña»**, y «Festival Diseña Santa Fe» donde hace falta el lugar. La pestaña sale del *Título SEO* de Yoast, cargado el 28/10/2026 en las cuatro páginas (con la meta descripción de inicio, que decía «La Diseña»):
  - Inicio: `Festival Diseña Santa Fe`
  - `Historia y Trayectoria · Festival Diseña Santa Fe`
  - `Formaciones · Festival Diseña Santa Fe`
  - `Documentación Oficial · Festival Diseña Santa Fe`
- **El peso de la home baja de ~25 MB a menos de 1 MB.** El visor de la galería cargaba los diez originales (1,8 a 2,6 MB cada uno) aunque nadie lo abriera, y el hero usaba otro original de 2,1 MB. Ahora el hero usa los tamaños de WordPress (768 a 1536), las fotos del visor se bajan al abrirlo y YouTube carga al tocar play.
- **Lo que queda del lado de WordPress** —afecta a todo el sitio, probarlo en otras páginas antes—:
  - *Elementor → Ajustes del sitio → Tipografía*: las fuentes globales piden Alegreya Sans, Andada Pro y Rubik, que no se usan, y Encode Sans dos veces con 18 variantes. Pasarlas todas a Encode Sans.
  - *Elementor → Ajustes → Funciones*: activar *Inline Font Icons*. Hoy se cargan tres hojas de Font Awesome y dos veces eicons sin ningún ícono en la página.
  - *Elementor → Ajustes del sitio → Tipografía → Enlaces*: el color de hover es el verde `#12cb8e` (`.elementor-kit-2577 a:hover`) y pinta de verde los links de todo el sitio. Las páginas del festival lo pisan; pasarlo a Azul 01 lo arregla en todas.
  - El HTML no se guarda en caché: Cloudflare responde `DYNAMIC`. Hace falta un plugin de caché de página (se instala por ZIP) o APO de Cloudflare.
- **Geologica sigue en el header**, sólo en la palabra «CULTURA» del logo. Es el header de todo el sitio (`sitio-nuevo/header.html`); si también ahí va Encode Sans, se cambia en ese archivo.
- **Disertantes sin foto.** LinkedIn no muestra perfiles ni fotos sin iniciar sesión, así que van con iniciales sobre celeste. Lo correcto es pedirles la foto a cada uno, con permiso de uso. Para sumarla: subirla a Medios y reemplazar su `<span class="fd-avatar">` por `<img class="fd-avatar" src="…" width="192" height="192" loading="lazy" alt="">`.
- **Rosario Kerz no tiene CV publicado.** Se sacó el *Ver CV* que llevaba a un texto de relleno; cuando esté, se suma el enlace y su ventana como en los demás.
- **El menú ya no queda fijo al bajar.** No lo hacía antes, porque estaba en un widget propio y `position: sticky` no sale de su contenedor, y además quedaba debajo del header fijo.
- **Cambios de texto:** el hero ya no repite «Festival Diseña es…», porque el título de la página lo dice justo arriba. «¿Tenés una marca? Cómo participar» lleva a Documentación Oficial, donde están los lineamientos, y no a Formaciones.
- **Confirmar los hitos:** «2017, 10 años» y «2022, 15 años» no cierran con una primera edición en 2008. Cierran si se cuentan ediciones (10.ª y 15.ª), no años.

Este repositorio contiene **la documentación de diseño y el plan**, no el child theme. El tema arranca en la Fase 3 del plan.

Para ver el sistema visual con los componentes funcionando —vidrio, botones con sus estados, el remate de barras, la lámina del footer— abrí `docs/sistema-visual.html`.

El PDF se genera capturando cada página con el render real del navegador, no dejando que Chromium pagine solo. Eso conserva el `backdrop-filter`, los degradés y el grano, y permite cortar las páginas donde no parten ninguna tarjeta ni dejan un título huérfano al pie. **La contra: el texto es imagen, no es seleccionable ni buscable.** Para leer y copiar, el HTML.

Para regenerarlo, con `playwright` instalado:

```
node docs/build-pdf.mjs
```

Escribe `docs/sistema-visual.pdf` y, antes de hacerlo, **aborta si alguna tarjeta quedó partida**. La línea que imprime —`PARTIDAS 0 · HUERFANOS 0`— es la verificación, no un adorno: si alguno de los dos da distinto de cero hay que mirar el corte antes de publicar.

## El prototipo en Figma

El rediseño está dibujado en Figma, sobre contenido **real** del sitio —no
*lorem ipsum* ni secciones inventadas— tomado del relevamiento del HTML
publicado.

<https://www.figma.com/design/zpRpd7PIrH1inGQ4w6BcsT/>

| Pantalla | Qué resuelve |
|---|---|
| `01 · Sistema` | Paleta, tipografía, botones con sus estados, el remate de barras y el material de vidrio |
| `02 · Inicio` | Muestra destacada, propuestas vigentes, los 17 destinos agrupados y las publicaciones en PDF |
| `03 · Ficha de espacio cultural` | La plantilla de `/museos-y-salas/<slug>/`: datos prácticos, muestras y galería |
| `04 · Museos y Salas` | El hub con los 10 espacios municipales |
| `05 · Inicio mobile` | El mismo home a 390 px |

Dos cosas que el prototipo decide y conviene no perder de vista:

- **No hay agenda.** Ya existe en `agenda.santafeciudad.gov.ar` y se enlaza
  hacia afuera, rotulada. El sitio sigue siendo un directorio de destinos.
- **Los datos prácticos de la ficha son de relleno.** Horarios, dirección y
  accesibilidad del Museo de la Constitución Nacional están puestos para
  dimensionar la plantilla; hay que reemplazarlos por los reales antes de
  usarla como referencia de contenido.

## Cómo se entrega

Sin acceso al servidor no hay build, ni WP-CLI, ni SSH. El child theme se construye localmente y se sube como **ZIP** desde *Apariencia → Temas → Añadir nuevo*. El CSS va compilado y las tipografías autoalojadas.

Dos cosas hay que cargarlas a mano en el panel, y si no se hacen el tema pelea especificidad para siempre:

1. La **Global Color Palette de Astra** con los cuatro colores.
2. Los **Global Colors de Elementor** (*Site Settings*), más *Disable Default Colors* y *Disable Default Fonts* en **Elementor → Settings**.

## Herramientas para Claude Code

El repo trae configuradas tres herramientas para trabajar con Claude Code. Las skills de [agent-skills](https://github.com/addyosmani/agent-skills) viven en `.claude/skills/` y no requieren instalación; las otras dos se instalan una vez por máquina:

```bash
pip install graphifyy==0.9.84
claude plugin install ponytail@ponytail --scope project
```

- **graphify** arma un grafo del código en `graphify-out/` (no se versiona). Los hooks de `.claude/settings.json` lo llaman en cada lectura y búsqueda, así que tiene que estar en el `PATH`. Para generarlo o actualizarlo: `graphify update .`
- **ponytail** queda habilitado para el proyecto desde `.claude/settings.json`.
