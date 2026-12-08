# Fundación Lumière · Contenidos de la web oficial

## Abrir en local

Descomprime la carpeta y abre `index.html`. La web usa HTML, CSS y JavaScript. Incluye la portada, las siete páginas de información y el micrositio público `jornadas/index.html`. En el navegador local puedes rellenar los dos formularios y probar sus campos. El envío solo está configurado para el dominio oficial.

## Publicar conservando www.fundacionlumiere.org

Haz una copia del alojamiento actual y publica primero en un entorno de prueba. Conserva los nombres de las páginas, la carpeta `/jornadas/` y cualquier servicio privado o recurso del servidor relacionado con las jornadas. Si cambias de alojamiento, comprueba los registros DNS de la web y del correo, el certificado HTTPS y el encaminamiento existente.

- El formulario de la portada usa `POST /contact/form-handler.php`. El formulario de reserva de Jornadas Online usa `POST /jornadas/php/contact.php`. Son los destinos del sitio oficial. Conserva esos servicios junto con la configuración de correo o conecta servicios equivalentes. Los archivos PHP privados no forman parte del ZIP. Comprueba con la Fundación la recepción real de ambos mensajes antes de publicar.
- Revisa que el QR oficial de donación siga siendo el vigente. El ZIP contiene la imagen publicada en la portada original.
- El mapa y la imagen de recortes de prensa de las jornadas presenciales no se pudieron recuperar del origen. Los listados de ciudades y medios sí están incluidos.
- Los testimonios de Jornadas Online conservan las atribuciones «Colegio XXXX» o «Colegio XXX» de la página pública. Si la Fundación tiene atribuciones revisadas, actualízalas antes de publicar.
- Elimina `noindex, nofollow` de las páginas cuando la versión pública esté aprobada. Comprueba los enlaces y la indexación en el dominio definitivo.
