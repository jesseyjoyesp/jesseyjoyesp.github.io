# jesseyjoyesp
Página web de la comunidad de fans de Jesse &amp; Joy en España.

## Solicitudes de alta y correo

La portada espera un servicio en `/api/join`. Si la web se sirve desde GitHub Pages, que es estático, cambia el atributo `action` de `#join-form` por la URL HTTPS completa del Worker. En el Worker, configura `SITE_ORIGIN` con el origen exacto de la web, sin ruta ni barra final. El formulario permanece deshabilitado si la API no está disponible o el envío está desactivado.

El Worker de `api/join-worker.mjs` está preparado para Brevo. Configura `BREVO_API_KEY`, `CLUB_INBOX` y `SENDER_EMAIL` como secretos del servidor. El remitente debe estar verificado en Brevo. Configura también `SITE_ORIGIN`, `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID` y, opcionalmente, `CONFIRM_REDIRECT_URL`. La plantilla de confirmación de Brevo debe incluir el enlace DOI. La lista debe tener un atributo de texto `COUNTRY`, además de `FIRSTNAME` y `LASTNAME`.

En Brevo, configura una automatización de bienvenida al incorporarse a esa lista tras confirmar el correo. Incluye en el mensaje el enlace de invitación vigente de WhatsApp y el enlace de baja de la newsletter. Mantén la invitación dentro del correo. Activa esa automatización y después establece `JOIN_ENABLED` en `true`.

El envío del formulario solicita la confirmación por correo y avisa al buzón del club. Si falla el aviso interno después de iniciarse la confirmación, el Worker registra el fallo sin datos personales para evitar que el solicitante repita el envío. Comprueba ambos correos y la incorporación a la lista con una solicitud de prueba antes de abrir el formulario.
