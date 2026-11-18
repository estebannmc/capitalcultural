=== Capital Cultural – Programación de Museos ===
Contributors: Esteban Maximiliano Córdoba
Tags: cultura, espacios culturales, museos, agenda, shortcode, santa fe
Requires at least: 6.5
Tested up to: 6.6
Requires PHP: 8.0
Stable tag: 3.12.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Gestión centralizada de la programación de todos los espacios culturales de la Secretaría de Cultura de la ciudad de Santa Fe.

== Descripción ==

Capital Cultural – Programación de Museos crea un tipo de contenido propio para cargar propuestas culturales y mostrarlas automáticamente mediante shortcodes. Sirve para cualquier espacio de la Secretaría de Cultura (museos, teatros, centros culturales, bibliotecas, salas y espacios al aire libre), no sólo para museos. No depende de ACF, Elementor Pro ni otros plugins externos.

El plugin incluye:

* Tipo de contenido "Programación Cultural".
* Taxonomía de espacios culturales.
* Taxonomía de categorías de programación.
* Campos de fecha, horarios, ubicación, enlace externo, destacado y estado manual.
* Cards responsive con cinco columnas por defecto en desktop.
* Modal accesible con información completa y botón de compartir.
* Shortcode genérico y alias para los espacios iniciales.
* Slider de propuestas activas para el inicio del sitio, con filtro opcional por categoría y movimiento configurable.
* Pantallas administrativas "Ajustes" y "Ayuda y shortcodes".

Autor: Esteban Maximiliano Córdoba.

== Instalación ==

1. Subí el archivo `capital-cultural-programacion.zip` desde Plugins > Agregar nuevo > Subir plugin.
2. Activá "Capital Cultural – Programación de Museos".
3. Entrá a Programación Cultural > Agregar nueva.
4. Cargá título, descripción, imagen destacada, extracto, espacio, categoría y fecha de inicio.
5. Publicá la propuesta.
6. Colocá el shortcode correspondiente en Elementor Free usando el widget Shortcode o en el editor de WordPress.

== Shortcodes disponibles ==

= Museo Sor Josefa =

Abreviado:

`[sorjosefa]`

Genérico equivalente:

`[cc_programacion espacio="sor-josefa"]`

= Museo del Teatro =

Abreviado:

`[museodelteatro]`

Genérico equivalente:

`[cc_programacion espacio="museo-del-teatro"]`

= Museo de la Constitución Nacional =

Abreviado:

`[museoconstitucion]`

Genérico equivalente:

`[cc_programacion espacio="museo-de-la-constitucion"]`

= Casa Museo César López Claro =

Abreviado:

`[cesarlopezclaro]`

Genérico equivalente:

`[cc_programacion espacio="cesar-lopez-claro"]`

= Centro Experimental del Color =

Abreviado:

`[cec]`

Genérico equivalente:

`[cc_programacion espacio="cec"]`

= Fotogalería Municipal =

Abreviado:

`[fotogaleria]`

Genérico equivalente:

`[cc_programacion espacio="fotogaleria"]`

= Museo de la Ciudad =

Abreviado:

`[museodelaciudad]`

Genérico equivalente:

`[cc_programacion espacio="museo-de-la-ciudad"]`

= Casa del Brigadier Estanislao López =

Abreviado:

`[casadelbrigadier]`

Genérico equivalente:

`[cc_programacion espacio="casa-del-brigadier"]`

= Museo del Colegio Inmaculada =

Abreviado:

`[museoinmaculada]`

Genérico equivalente:

`[cc_programacion espacio="museo-inmaculada"]`

= Shortcode genérico para nuevos espacios =

`[cc_programacion espacio="nuevo-espacio"]`

Cuando agregues un nuevo espacio desde WordPress, podés usar su slug inmediatamente con el shortcode genérico. No hace falta modificar código.

= Slider de propuestas activas y próximas para el inicio =

Muestra propuestas publicadas cuyo estado calculado sea `Activa` o `Próximamente`. Puede mostrar todas las categorías, una o varias categorías elegidas, y tomar la configuración por defecto desde Programación Cultural > Ajustes.

Debajo del slider hay un paginado en rayas, una por pantalla, que marca la posición y permite saltar. Aparece solo cuando hay más de una pantalla de propuestas.

El título por defecto acompaña a los estados que el slider realmente trae: con los dos marcados dice "Propuestas activas y próximas"; si en los ajustes se deja afuera "Próximamente", vuelve a decir "Propuestas activas". Se puede forzar otro con el atributo `titulo` o desde el título por defecto de los ajustes.

Shortcode principal:

`[cc_propuestas_activas]`

Mostrar solo muestras:

`[cc_propuestas_activas categoria="muestra"]`

Mostrar talleres:

`[cc_propuestas_activas categoria="taller"]`

Mostrar varias categorías:

`[cc_propuestas_activas categorias="muestra,taller"]`

Atajos disponibles:

`[cc_muestras_activas]`

`[cc_actividades_activas]`

`[cc_talleres_activos]`

`[cc_cursos_activos]`

Alias de compatibilidad:

`[cc_muestras_activas_slider]`

`[cc_talleres_activas]`

`[cc_cursos_activas]`

Ejemplo limitando cantidad:

`[cc_propuestas_activas categoria="muestra" cantidad="6"]`

Ejemplo filtrando por espacio:

`[cc_propuestas_activas categoria="muestra" espacio="sor-josefa"]`

Ejemplo sin título interno, útil cuando Elementor ya tiene un encabezado:

`[cc_propuestas_activas titulo=""]`

Ejemplo con movimiento y próximas incluidas:

`[cc_propuestas_activas categorias="muestra,taller" estados="activa,proximamente" movimiento="si" velocidad="4500"]`

== Atributos ==

`espacio=""`

Slug del espacio cultural. Se usa en `[cc_programacion]` y opcionalmente en `[cc_propuestas_activas]` para filtrar el slider.

`cantidad="-1"`

Cantidad de propuestas a mostrar. `-1` muestra todas.

`columnas="5"`

Cantidad de columnas de desktop. Acepta valores de 1 a 6. En tablet y mobile el responsive tiene prioridad.

`categoria=""`

Slug de una categoría para el slider de propuestas activas, por ejemplo `muestra`, `actividad`, `taller` o `curso`.

`categorias=""`

Lista de slugs separados por coma para el slider de propuestas activas, por ejemplo `muestra,taller`. Si no se define ninguna categoría en el shortcode ni en el panel, el slider muestra todas.

`estados="activa,proximamente"`

Estados incluidos en el slider. Por defecto se muestran activas y próximamente. Acepta `activa`, `proximamente` o `activa,proximamente`. También se puede restringir desde Programación Cultural > Ajustes.

`mostrar_extracto="si"`

Usá `si` para mostrar extracto o `no` para ocultarlo.

`texto_vacio="No hay propuestas cargadas para este espacio."`

Mensaje cuando no hay propuestas publicadas para el espacio.

`titulo="Propuestas activas"`

Título interno del slider de propuestas activas. Puede dejarse vacío con `titulo=""`.

`movimiento="si"`

Activa o desactiva el movimiento automático del slider. También se puede configurar desde el panel del plugin.

`velocidad="4500"`

Tiempo entre movimientos del slider, en milisegundos.

`pausar_hover="si"`

Pausa el movimiento cuando el cursor o el foco están sobre el slider.

== Ejemplos ==

Mostrar todas:

`[sorjosefa cantidad="-1"]`

Limitar cantidad:

`[sorjosefa cantidad="10"]`

Cinco columnas:

`[sorjosefa columnas="5"]`

Cuatro columnas:

`[sorjosefa columnas="4"]`

Tres columnas:

`[sorjosefa columnas="3"]`

Dos columnas:

`[sorjosefa columnas="2"]`

Una columna:

`[sorjosefa columnas="1"]`

Ocultar el extracto:

`[sorjosefa mostrar_extracto="no"]`

Mostrar el extracto:

`[sorjosefa mostrar_extracto="si"]`

Cambiar el mensaje vacío:

`[sorjosefa texto_vacio="Próximamente se publicarán nuevas propuestas."]`

Combinar atributos:

`[sorjosefa cantidad="10" columnas="5" mostrar_extracto="no" texto_vacio="Próximamente se publicarán nuevas propuestas."]`

Ejemplo genérico completo:

`[cc_programacion espacio="sor-josefa" cantidad="10" columnas="5" mostrar_extracto="si" texto_vacio="No hay propuestas cargadas para este espacio."]`

Slider para el inicio:

`[cc_propuestas_activas categorias="muestra,taller" cantidad="6" mostrar_extracto="si" titulo="Propuestas activas"]`

== Campos disponibles ==

* Fecha de inicio: obligatoria.
* Fecha de finalización: opcional.
* Horarios: opcional.
* Sala o ubicación: opcional.
* Enlace externo: opcional. Acepta cualquier link válido.
* Texto del botón externo: opcional, por defecto "Más información".
* Destacar propuesta: opcional.
* Ofrecer imagen para historias: opcional, desactivado por defecto. Mientras no se tilde, el botón "Compartir" copia el enlace directamente.
* Muestra principal: opcional, permite ubicar una actividad inmediatamente antes de la muestra en la que sucede.
* Estado manual: Automático, Próximamente, Activa, Finalizada, Permanente, Suspendida o Reprogramada.

== Recomendaciones para la imagen destacada ==

En la grilla y en el slider el plugin recorta la imagen destacada a 16:9, siempre centrada, para que las tarjetas queden parejas: ahí conviene subir fotos con el motivo principal centrado. En el modal la imagen va recortada a 1152x1536, la proporción 3:4 de esa columna. El recorte lo hace WordPress al subir el archivo y toma el centro de la foto, así que para la ficha conviene que el motivo principal no quede en un extremo.

Las fotos subidas antes de la versión 3.7.0 no tienen ese recorte: lo reciben la primera vez que se guarda su propuesta. Para hacerlo de una sola vez en todas, sirve cualquier plugin del tipo "Regenerate Thumbnails". Mientras tanto se usa la imagen original y el recorte lo resuelve el CSS, con el mismo resultado en pantalla. No se generan ni modifican archivos: todo el acomodado es por CSS. Para que el recorte se vea nítido en el modal (donde la imagen ocupa más espacio en pantallas de escritorio), subí fotos de al menos 1200 píxeles en su lado más corto. Con imágenes más chicas, el navegador tiene que agrandarlas para cubrir el recuadro y se ven pixeladas.

== Compartir una propuesta ==

El modal incluye un botón "Compartir". Cuando la propuesta tiene activada la casilla "Ofrecer imagen para historias", el botón abre dos opciones:

* **Imagen para historias**: arma al momento una imagen vertical de 1080x1920 con la foto de la propuesta, la categoría, el título, el espacio y las fechas. En celulares la entrega a la hoja de compartir del sistema, desde donde se publica en historias de Instagram o se manda por WhatsApp. En escritorio ningún navegador puede compartir archivos, así que la descarga.
* **Copiar enlace**: copia el enlace de esa propuesta al portapapeles.

La casilla viene desactivada, así que por defecto no hay menú: el botón copia el enlace de una.

La imagen se genera en el navegador con canvas, sin servidor ni archivos nuevos en la biblioteca de medios. Si la foto está en otro dominio sin CORS habilitado, el navegador no deja exportarla y el botón comparte el enlace.

El texto y el logo quedan dentro de la zona segura de historias: 250 píxeles libres arriba y abajo, que es lo que tapan la interfaz de Instagram y los botones del sistema. La foto sí sangra, porque es decoración. El alto de la foto se calcula para cada propuesta según cuánto ocupe el título, de modo que nada se empuje fuera de esa zona.

Al pie, abajo a la derecha, va el logo oficial: `assets/img/logo-municipalidad.svg`, el SVG del Brandbook con el escudo, con el bloque SF macizo en azul y la leyenda "Municipalidad de Santa Fe" centrada debajo. Para usar otro archivo, se carga en Programación Cultural > Ajustes > "Imagen para compartir"; en ese caso se dibuja tal cual vino, sin agregarle leyenda.

El enlace apunta a la página donde está el shortcode más un ancla `#ccp-propuesta-ID`. Al abrir ese enlace, el plugin abre automáticamente el modal de esa propuesta.

== Ordenamiento ==

Las propuestas publicadas se muestran siempre, incluidas las históricas. El orden es:

1. Activas.
2. Próximamente.
3. Permanentes.
4. Reprogramadas.
5. Suspendidas.
6. Finalizadas.

Dentro de cada grupo aparecen primero las destacadas. Luego se ordenan por fecha de inicio, salvo las finalizadas, que se ordenan por fecha final descendente. Las actividades vinculadas a una muestra aparecen inmediatamente antes de su muestra principal. Si no se selecciona una relación, las actividades de un día se vinculan automáticamente cuando suceden dentro de las fechas de una muestra del mismo museo.

== Agregar nuevos espacios culturales ==

1. Entrá a Programación Cultural > Espacios culturales.
2. Creá el espacio y definí su slug.
3. El plugin genera automáticamente un shortcode abreviado a partir del slug, quitando los guiones. Por ejemplo, un espacio con slug `centro-cultural-nuevo` habilita `[centroculturalnuevo]` de inmediato, sin tocar código.
4. También podés usar siempre el shortcode genérico: `[cc_programacion espacio="slug-del-espacio"]`.

== Agregar un alias de shortcode con nombre personalizado ==

Si preferís que el abreviado no coincida con el slug sin guiones (como pasa con `[museoconstitucion]`), editá `includes/class-ccp-shortcodes.php` y agregá una entrada al método `aliases()`:

`'nuevoalias' => 'slug-del-espacio',`

Ese nombre personalizado tiene prioridad sobre el generado automáticamente.

== Estructura general ==

* `capital-cultural-programacion.php`: bootstrap y cabecera del plugin.
* `includes/`: clases de CPT, taxonomías, metaboxes, ajustes, shortcodes, estados, fechas, enlaces para compartir, assets y avisos.
* `assets/js/admin.js`: selector del logo para compartir.
* `assets/img/`: logo de la Municipalidad para la imagen de historias.
* `templates/`: render de grilla, card, modal y mensaje vacío.
* `assets/css/`: estilos frontend y admin.
* `assets/js/frontend.js`: modal, slider y compartir sin jQuery.
* `uninstall.php`: conserva datos por defecto.

== Desinstalación ==

Por defecto no se eliminan propuestas, taxonomías ni metadatos para evitar pérdida accidental de información cultural.

Para permitir limpieza completa, definí `CCP_DELETE_ALL_DATA` como `true` antes de desinstalar o usá el filtro `ccp_delete_all_data_on_uninstall`.

== Changelog ==

= 3.12.0 =
Turnos de visita. Nuevo tipo de pregunta "Turno de visita" en el constructor de formularios: se elige el espacio y la pregunta con la cantidad de personas. La persona elige el día y ve solo los horarios en que el espacio recibe visitas esa época del año, cada uno con los lugares que quedan.
Los turnos salen de la ficha del espacio: arrancan al abrir cada franja y se repiten cada "duración de la visita + 15 minutos" sin pasarse del cierre. El cupo se descuenta por la cantidad de personas del grupo y se comparte entre todos los formularios del mismo espacio; dos pedidos simultáneos no se pasan del cupo. Borrar una respuesta libera sus lugares.
En la ficha de cada espacio, nuevo campo "Fechas en que cierra" (una fecha o un período por línea). Nueva pantalla Programación Cultural > Feriados, para todos los espacios: un feriado usa solo las franjas marcadas "Feriados". Viene con los feriados nacionales de fecha fija de este año y el que viene.
Si el formulario no tiene casillas propias, el aviso al equipo va al correo del espacio del turno y la confirmación se responde a esa misma casilla.
La plantilla "Visita guiada" ahora pide la cantidad de personas y el turno, en lugar del día y el horario sueltos.

= 3.11.1 =
En la ficha de un espacio sin texto para visitas en grupo, el teléfono y el correo van con el título "Contacto" en lugar de "Visitas educativas en grupo".

= 3.11.0 =
Los formularios pasan a este plugin, que ahora se llama "Capital Cultural – Programación". Es el mismo código que el plugin "Capital Cultural – Formularios" 0.2.0, en la carpeta formularios/, con las mismas tablas (cc_ccf_*), opciones, roles, la misma ruta /formularios/<enlace> y la misma ruta REST: no se pierde ningún formulario ni ninguna respuesta.
Para pasar: subir esta versión, desactivar "Capital Cultural – Formularios" y borrarlo. Mientras el plugin viejo esté activo, los formularios de este no se cargan (para no chocar) y el panel muestra un aviso.
Requiere PHP 8.1.

= 3.10.0 =
Ficha de cada espacio cultural en un solo lugar. En Programación Cultural > Espacios culturales > Editar se cargan la dirección, la ubicación en el mapa, el correo, el teléfono o WhatsApp, la entrada, el texto para grupos, el cupo y la duración de las visitas guiadas, las franjas horarias (días, feriados, meses y rangos de horas) y notas de texto libre. El texto de los horarios se arma solo ("Miércoles a viernes de 9:30 a 12:30 horas.") y hay una vista previa en la misma pantalla.
Nuevo shortcode `[cc_espacio_visita espacio="sor-josefa"]`: el bloque "Visitá…" de la página de cada espacio, con horarios, entrada, dirección, contacto y mapa. "Ver en mapa" y "Cómo llegar" abren la app de mapas del celular (Apple Mapas en iPhone y iPad, la elegida en Android) y Google Maps en la computadora.
Al actualizar se cargan las fichas de los diez espacios de Museos y Salas en los espacios que todavía no tienen; una ficha editada en el panel nunca se pisa.

= 3.9.3 =
Menos aire entre categoría, título, espacio y estado con fecha en el modal: 8, 8 y 14 px en lugar de 14, 16 y 22, que con el reset de la página ya resuelto se veían exagerados.

= 3.9.2 =
El aire entre categoría, título, espacio y estado con fecha, y la separación entre párrafos de la descripción, no se veían en páginas que envuelven el shortcode en un bloque HTML con su propio reset (como Centro Cultural Municipal, con `#cm :is(h2, p, ul, figure) { margin: 0 }`). Un selector con ID le gana a cualquier clase, así que esos márgenes y el color del título del modal ahora van con `!important`; el título además dejaba de verse azul.

= 3.9.1 =
El enlace externo del botón "Más información" acepta cualquier link válido. Antes se validaba con una función pensada para peticiones HTTP que hace el propio servidor, y algunos links se guardaban vacíos. Las tarjetas de la grilla y del slider muestran el espacio cultural debajo del título.

= 3.9.0 =
En mobile la imagen de la ficha queda fija arriba y el texto pasa por encima al hacer scroll. El fundido de la foto ahora es el borde superior del cuerpo, así que viaja con el texto y no deja un corte duro; sin scroll se ve igual que antes. Más aire entre categoría, título, espacio y estado con fecha. La descripción vuelve a separar párrafos: dentro de una página de bloques WordPress desactiva wpautop y el texto del editor clásico salía corrido, así que el modal lo aplica por su cuenta y les da margen a los párrafos por si el tema los deja en cero.

= 3.8.2 =
La imagen del modal se quedaba en su alto natural y dejaba un hueco hasta el borde de la caja, sobre todo en mobile. El tema del sitio fuerza `img { height: auto }` y le ganaba al estilo del plugin; las tarjetas ya se defendían de eso y al modal le faltaba.

= 3.8.1 =
Cada propuesta decide si ofrece la imagen para historias, con una casilla en el panel de edición. Viene desactivada: mientras no se tilde, el botón "Compartir" copia el enlace directamente, sin menú. Así la imagen se habilita sólo donde la foto da para publicarse en una historia, que es un recorte vertical tomado del centro.

= 3.7.0 =
La imagen destacada se recorta a 1152x1536, la proporción 3:4 de la columna de la ficha. El recorte se genera en la subida, así que el navegador baja un archivo del tamaño justo en vez de la foto entera. Las imágenes cargadas antes reciben el recorte la primera vez que se guarda su propuesta; mientras tanto se sigue usando la original, con el mismo resultado visual.

= 3.6.2 =
El menú de compartir quedaba tapado por la imagen: se abría hacia afuera del cuerpo de la ficha y el recorte de la ficha lo cortaba. Ahora se abre hacia el espacio libre. Además, al cuerpo del modal le faltaba `box-sizing`, así que su padding se sumaba al alto y empujaba el pie —con el botón de compartir— fuera del recorte.

= 3.6.1 =
La ficha vuelve al tamaño fijo y la imagen a llenar la columna por el alto. Mostrar la obra completa, como probaron 3.5.0 y 3.6.0, dejaba la descripción en una franja demasiado angosta. Se conserva lo que sí resolvió el pixelado: la limpieza del "auto" en el atributo sizes.

= 3.6.0 =
La ficha se adapta a la obra. Antes la imagen iba en una caja de tamaño fijo, así que una pintura apaisada o se recortaba o dejaba bandas arriba y abajo. Ahora la plantilla le pasa al CSS la proporción real de la imagen y de ahí salen el alto de la ficha y el ancho de la columna, de modo que la obra la llena entera y sin recortes. Las panorámicas muy extremas conservan bandas mínimas, porque la columna tiene un tope para que al texto no se le acabe el lugar.

= 3.5.0 =
El modal muestra la obra entera en lugar de recortarla: con el recorte anterior una pintura apaisada perdía casi la mitad del ancho. El fondo claro de la columna hace de passe-partout cuando la proporción no coincide. Además, el "auto" del atributo sizes se seguía colando: WordPress lo agrega en dos momentos distintos y el filtro anterior sólo cubría el primero, así que ahora también se limpia sobre el HTML ya renderizado.

= 3.4.1 =
La imagen del modal se veía pixelada en escritorio incluso con el `sizes` corregido. WordPress 6.7 antepone "auto" al `sizes` de las imágenes diferidas, y con "auto" el navegador descarta el valor declarado y usa el ancho de maquetado del `<img>`: dentro del modal, que arranca oculto, ese ancho es cero, así que elegía la copia más chica del srcset. El plugin ahora le saca ese "auto" sólo a la imagen del modal.

= 3.4.0 =
Las flechas del slider no llegaban a la última tarjeta: volvían al principio en cuanto el paso siguiente alcanzaba el final, así que la última propuesta sólo se veía arrastrando la barra. Se suma un paginado en rayas debajo del slider, una por pantalla, que marca en cuál estás y permite saltar; las flechas siguen arriba a la derecha. La imagen del modal se veía pixelada en escritorio: el atributo `sizes` pedía la mitad del ancho que necesita el recorte.

= 3.3.0 =
El botón "Compartir" del modal pasa a ofrecer las dos formas por separado: armar la imagen para historias o copiar el enlace de la propuesta. Antes decidía la hoja del sistema, así que en escritorio la imagen nunca estaba disponible; ahora ahí se descarga. El slider de inicio titula "Propuestas activas y próximas" cuando trae los dos estados, y el título se ajusta solo si en Ajustes se deja alguno afuera.

= 3.2.3 =
Los estados "Suspendida" y "Reprogramada" vuelven al subrayado rojo de los demás, sin fondo naranja.

= 3.2.2 =
Las flechas del slider aparecían vacías: el tema les pintaba el signo en blanco sobre fondo blanco, el mismo problema que tenía el botón de compartir. Se ajusta el plugin a la revisión del sistema visual que reemplaza el verde por el celeste (#57B8E9) y suma el naranja de submarca (#FCA100). El foco pasa a ser el anillo rojo con halo que define el sistema, en lugar de un outline. Los estados "Suspendida" y "Reprogramada" dejan de ir en texto rojo, que no alcanza AA, y usan el naranja de fondo con el texto en azul.

= 3.2.1 =
Ajustes sobre el sitio: el nombre del espacio respira respecto del título y del estado, el botón de compartir usa el mismo estilo que el de "Más información" y la cruz de cerrar en mobile deja de ser un círculo. Los botones toman el tamaño "Normal" del sistema visual, de 44 píxeles de alto, y el radio de 10 píxeles. El número de versión sube para que el navegador y la caché pidan el CSS y el JS nuevos: los assets se encolan con la versión del plugin, así que sin este cambio seguían sirviéndose los viejos.

= 3.2.0 =
El plugin deja de ser exclusivo de museos y pasa a cubrir todos los espacios culturales de la Secretaría de Cultura: se renombró el menú a "Programación Cultural", la ayuda lista automáticamente el shortcode de cada espacio cargado (teatros, centros culturales, bibliotecas, salas) y se agregaron categorías de programación nuevas (Espectáculo, Concierto, Ciclo, Festival, Visita guiada, Charla o conferencia). La actualización es aditiva: no se borra ni se renombra ningún espacio, categoría o propuesta ya cargada. En mobile el modal pasa a ocupar toda la pantalla, con la imagen en la mitad superior fundiéndose por degradé en el fondo de la mitad inferior, el texto en azul, scroll único de toda la ficha y la cruz de cerrar fija arriba a la derecha. La interfaz adopta el nuevo sistema visual: el verde sale de la interfaz y el acento pasa al rojo institucional (#E63312) en avisos, anillos de foco y subrayados; los hover de botones usan el azul #00325F. Las etiquetas en caja de categoría y estado se reemplazan por una volanta con la categoría sobre el título y el estado subrayado en rojo al inicio de la línea de fecha. Se quitó la herramienta de encuadre de imagen: el recorte queda siempre centrado. Los valores de foco ya guardados no se borran, simplemente dejan de usarse. El modal muestra el espacio cultural debajo del título y suma un botón de compartir que arma una imagen para historias de Instagram, con el enlace como alternativa; el enlace compartido abre directamente el modal de esa propuesta. La imagen respeta la zona segura de historias y lleva al pie el logo de la Municipalidad, que se puede reemplazar desde Programación Cultural > Ajustes. La pantalla de ajustes pasó a llamarse "Ajustes" porque ya no es sólo del slider.

= 3.1.0 =
Los shortcodes de propuestas activas (slider) ahora incluyen "Próximamente" además de "Activa" por defecto, tanto en el ajuste global como en cada shortcode. El modal de detalle usa un recorte de imagen más moderado y con altura acotada en escritorio, para que no se vea forzado ni pixelado en pantallas muy altas.

= 3.0.1 =
Los espacios culturales nuevos ahora generan su shortcode abreviado automáticamente al crearse, sin necesidad de editar el código PHP.

= 3.0.0 =
Slider con movimiento automático configurable desde el panel del plugin, selección de categorías y estados por defecto, y encuadre no destructivo de imagen por propuesta.

= 2.1.7 =
Vinculación de actividades con muestras, etiqueta "Finalizada", mejoras de modal e imágenes, y editor clásico para propuestas.

= 1.0.0 =
Versión inicial.
