# jesseyjoyesp
Página web de la comunidad de fans de Jesse &amp; Joy en España.

## Enviar solicitudes de alta por correo

1. En Brevo, verifica un remitente y crea una clave de API con permiso para enviar correo transaccional.
2. Despliega el Worker de la carpeta `api` en Cloudflare. Desde esa carpeta, ejecuta `npx wrangler deploy`. Configura `BREVO_API_KEY`, `CLUB_INBOX` y `SENDER_EMAIL` como secretos del Worker con `npx wrangler secret put NOMBRE` o desde su panel. El destinatario de prueba se configura en `CLUB_INBOX`.
3. Configura `SITE_ORIGIN` con el origen exacto de la web, sin ruta ni barra final. Establece `JOIN_ENABLED` en `true`. Si cambias estas variables en el archivo de configuración, vuelve a desplegar el Worker.
4. Si usas GitHub Pages, sustituye el atributo `action` del formulario en `index.html` por la URL HTTPS del Worker seguida de `/api/join`. Si el Worker ya atiende esa ruta en el dominio de la web, deja la ruta relativa.
5. Abre la web desde el origen configurado, envía una solicitud con datos de prueba y comprueba que el aviso llega al buzón del club. El formulario solo confirma el envío cuando Brevo acepta el aviso.

El servicio envía un correo al club con el nombre, los apellidos, el correo y el país. Al responder al aviso, la respuesta se dirige al correo del solicitante. El formulario queda deshabilitado si el servicio de envío no está configurado.
