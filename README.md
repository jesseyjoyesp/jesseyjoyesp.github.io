# jesseyjoyesp

Web de Un Besito Más España, club de fans de Jesse & Joy.

## Solicitudes con Formspree

1. Crea un formulario en Formspree y verifica el buzón que debe recibir las solicitudes.
2. En el formulario, abre **Workflow → Email** y selecciona ese buzón como destinatario. Cada solicitud válida generará un aviso con los datos del formulario. El campo `email` permite responder a la persona solicitante.
3. Copia la URL del formulario, como `https://formspree.io/f/IDENTIFICADOR`, en el atributo `data-formspree` de `index.html`. No publiques la dirección destinataria ni claves de cuenta en el repositorio.
4. Publica los cambios y haz una prueba con datos ficticios. La confirmación en la web indica que Formspree aceptó la solicitud. Comprueba también que haya llegado al buzón.

[Configurar el destinatario en Formspree](https://help.formspree.io/articles/form-and-project-settings/changing-a-form-email-address)

## Edición de la web

Añade únicamente información confirmada y aprobada por el club. Las propuestas pendientes se mantienen fuera del repositorio público.

- Edita las noticias en `tools/noticias.json`. Usa un identificador único en `slug`, la fecha del anuncio en `fecha`, el artista (`joy` o `jesse`), la categoría, el titular, los textos y la imagen. El campo `contenido` admite HTML editorial revisado. El campo opcional `corto` sustituye al titular en la portada.
- Edita los conciertos en `tools/agenda.json`. La fecha se interpreta en la zona horaria del recinto. Los estados de enlace son `anuncio`, `venta`, `preventa`, `pendiente` y `agotado`. Usa los dos últimos solo si hay confirmación. La descarga de calendario reserva el día del concierto y conserva los detalles y el enlace oficial.
- Ejecuta `python3 tools/noticias.py` con Python 3.10 o posterior y los datos de zonas horarias del sistema. El comando prepara las páginas estáticas, el menú, el pie, las vistas previas, los enlaces relacionados, los datos estructurados y el mapa del sitio. No envía cambios a GitHub.
- El generador conserva los bloques propios de index, joy, jesse, conciertos y novedades. La cabecera común parte de index y el pie de joy. Los artículos completos se regeneran desde el JSON. La hoja css/base.css se genera desde css/styles.css y navegacion.css.
- Revisa las diferencias, prueba la navegación y publica las fuentes junto con los archivos generados. Para retirar un artículo, elimina también su HTML y revisa los enlaces que apuntan a él.

## Comprobaciones y agenda

El generador comprueba automáticamente enlaces internos, identificadores y archivos de las páginas HTML. Para revisar también enlaces públicos, ejecuta `python3 tools/comprobar.py --externos`. Los errores 404 y 410 requieren revisión. Los límites de acceso de terceros se identifican como «Sin confirmar». La revisión externa no compra entradas ni envía formularios.

En la agenda, `alias` permite buscar por el nombre del área metropolitana. `coordenadas` guarda la latitud y longitud aproximadas de la ciudad, separadas por un espacio. El mapa de Norteamérica usa datos de dominio público de Natural Earth a escala 1:110 millones. Cada concierto conserva el nombre que figura en su ficha al exportar el calendario. Las fechas pasadas se excluyen del marcado al generar y al cargar la página según la zona horaria del recinto.

Las fotografías del archivo del dúo mantienen los créditos y las licencias de Wikimedia Commons en cada pie. Para incorporar una portada local autorizada, guarda la imagen en images y actualiza imagen y dimensiones en tools/noticias.json antes de generar la web.

## Archivo de actuaciones en España

El contenido de cada ficha se edita en los artículos de `tools/directos.html`. Conserva los identificadores de fecha, fuentes y créditos originales. Ejecuta `python3 tools/noticias.py` para regenerar el índice, las fichas individuales, la agenda vigente, el buscador y el mapa del sitio. El enlace anterior con `#fecha-` sigue abriendo la ficha correspondiente. Las fechas incompletas se mantienen con precisión de mes.

Los favoritos se guardan en el navegador de cada visitante. El buscador descarga `busqueda.json` al abrirlo. Las búsquedas de la agenda y del archivo se pueden compartir mediante la dirección de la página.
