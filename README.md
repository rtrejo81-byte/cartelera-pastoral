# Cartelera Pastoral Familiar

Sitio web de la **Pastoral Familiar de la Parroquia Monte Tabor**, Ciudad Merliot (Santa Tecla): **calendario de actividades**, avisos, cumpleaños, recursos, galería, contactos, oración y el horario mensual del Santísimo. Varios coordinadores pueden publicar desde su teléfono y los cambios aparecen en la web de todos.

Está hecho con **HTML, CSS y JavaScript puro**, sin compiladores ni dependencias de desarrollo. Se publica tal cual en **GitHub Pages** y, cuando quieres trabajo en equipo, se conecta a **Supabase** (gratis).

![Portada de la Cartelera Pastoral Familiar](docs/capturas/portada.jpg)

---

## Lo que incluye

- **Calendario** con vista de mes y agenda, filtros por tipo de actividad y **por comunidad**, exportación a `.ics` (Google/Apple Calendar) e impresión.
- **Actividades fijas recurrentes**: la misa de comunidad de cada viernes (6:00 p. m.) y la misa parroquial del primer domingo (5:00 p. m.) se repiten solas en el calendario, sin duplicarlas mes a mes.
- **Servicios asignados**: cada misa de viernes muestra qué comunidad se encarga ese día; se administra por fecha.
- **Horario del Santísimo**: los domingos, una hora de adoración por comunidad, organizada mes a mes y editable desde el panel.
- **Avisos** con prioridad, fijados arriba, fecha de vigencia y búsqueda.
- **Muro de la comunidad**: saludos, mensajes y videos enviados por cualquiera, con aprobación de un coordinador antes de publicarse.
- **Novedades**: globito flotante con lo nuevo desde tu última visita (actividades, avisos, álbumes, recursos y mensajes).
- **Actualización automática**: el contenido se revisa cada minuto y al volver a la pestaña; la PWA detecta versiones nuevas. También hay un botón **Actualizar ahora** en el pie.
- **Notificaciones al instalar**: al abrir la app instalada por primera vez, ofrece activarlas con un solo toque.
- **Cumpleaños por comunidad**: cada fecha puede pertenecer a una comunidad o quedar como General, y la vista pública se filtra por comunidad.
  - Si el proyecto ya está en Supabase, ejecuta una vez `supabase/add-birthday-community.sql` en el SQL Editor.
- **Personas conectadas**: el Resumen del panel muestra cuántos dispositivos están viendo la cartelera en ese momento; no aparece en la web pública.
- **Corazones en fotos**: cada foto de un álbum puede recibir un “Me gusta” con contador; se guarda por dispositivo.
  - Para que los corazones se compartan en la nube, ejecuta una vez `supabase/add-photo-likes.sql`.
- **Manual para coordinadores**: guía visual en PDF para publicar, aprobar y compartir: [`docs/Manual-Coordinadores-Pastoral-Familiar.pdf`](docs/Manual-Coordinadores-Pastoral-Familiar.pdf).
- **Detalles de temporada**: Adviento, Navidad, Reyes Magos y Candelaria cambian solos en la portada, con un acento discreto en el encabezado.
- **Compartir QR**: código generado con la dirección actual, para imprimir o enviar por WhatsApp.
- **Cumpleaños y aniversarios** agrupados por mes.
- **Recursos** (documentos, enlaces, formularios, videos) por categoría.
- **Galería** general de álbumes con visor de fotos.
- **Fotos por comunidad**: cada comunidad tiene su espacio y puede subir las fotos que necesite, desde archivos o con la cámara del teléfono; también acepta enlaces externos (Drive, etc.).
- **Imagen opcional en actividades y avisos**: se ve completa en la ficha y en la agenda del día; al tocarla se abre en grande.
- **Equipo y comunidades**: los cinco ejes de la pastoral y las cinco comunidades, con sus coordinadores y datos de contacto.
- **Oración**: envío de intenciones (públicas o solo para el equipo) y botón “Amén”.
- **Propuesta pública de actividades**: cualquier miembro envía una idea y un coordinador la aprueba.
- **Panel de administración** con acceso, bandeja de aprobación, alta/edición/baja de todo el contenido y ajustes del sitio.
- **Medidor de almacenamiento** en Ajustes: MB usados, porcentaje del 1 GB y archivos en el bucket.
- **Acceso de coordinadores**: cada uno entra con su teléfono y contraseña, y puede cambiar su contraseña desde Ajustes.
- **Crear desde el calendario**: un coordinador toca un día y agrega la actividad con la fecha ya precargada.
- **Modo demo local**: la web funciona sin configurar nada, guardando los datos en el navegador.
- **Notificaciones del navegador** para novedades aprobadas, mientras la web o la PWA estén abiertas o en segundo plano.
- **Instalable como app (PWA)**: icono propio, pantalla completa y guía para generar un APK Android.
- **Tiempo real** cuando está conectada a Supabase.
- Diseño **responsive**, accesible con teclado y listo para imprimir.

| Calendario | Panel de coordinadores |
| --- | --- |
| ![Calendario mensual](docs/capturas/calendario.jpg) | ![Panel de administración](docs/capturas/panel.jpg) |

![Horario del Santísimo, una hora por comunidad](docs/capturas/santisimo.jpg)

![Servicios de misa y comunidad](docs/capturas/servicios.jpg)

![Equipo y comunidades de la pastoral](docs/capturas/equipo.jpg)

![Fotos por comunidad](docs/capturas/fotos.jpg)

<p align="center">
  <img src="docs/capturas/movil.jpg" alt="Vista móvil" width="300">
</p>

---

## Inicio rápido (ver la web en tu computadora)

Los archivos usan módulos de JavaScript, así que necesitan servirse por HTTP (abrir `index.html` con doble clic no funciona en Chrome).

Con Python instalado:

```bash
cd cartelera-pastoral
python -m http.server 8000
```

Abre <http://localhost:8000>.

Alternativas: extensión **Live Server** de VS Code, o cualquier servidor estático.

> La primera vez arranca en **modo demostración** con datos de ejemplo. Puedes entrar al panel con cualquier correo y contraseña. Todo lo que edites se guarda en ese navegador.

---

## Publicarlo en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `cartelera-pastoral`).
2. Sube **el contenido** de esta carpeta (no la carpeta completa): `index.html`, `assets/`, `js/`, `docs/`, etc.
3. Entra a **Settings → Pages**.
4. En *Source* elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
5. En uno o dos minutos la web estará en `https://TU-USUARIO.github.io/cartelera-pastoral/`.

Guía detallada, con comandos y solución de problemas: **[docs/GUIA-DESPLIEGUE.md](docs/GUIA-DESPLIEGUE.md)**. Ruta corta: **[docs/PUBLICAR-RAPIDO.md](docs/PUBLICAR-RAPIDO.md)**.

### Revisión con el equipo

Antes de abrir la edición a todos los coordinadores, comparte la URL y usa la **[guía de revisión](docs/REVISION.md)**: incluye la lista de qué revisar, cómo mandar observaciones y qué datos faltan.

---

## Que el equipo edite desde cualquier dispositivo

GitHub Pages solo sirve archivos estáticos: no puede guardar cambios por sí solo. Para eso está **Supabase**, que aporta base de datos, usuarios y almacenamiento de imágenes en su plan gratuito.

1. Crea un proyecto en <https://supabase.com>.
2. Abre **SQL Editor**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y ejecútalo.
3. Copia la **Project URL** y la **anon public key** en [`js/config.js`](js/config.js).
4. Crea los usuarios de los coordinadores y dale rol de administrador al primero.

Paso a paso con capturas de dónde hacer clic: **[docs/GUIA-SUPABASE.md](docs/GUIA-SUPABASE.md)**.

Para dar de alta a los **10 coordinadores actuales** (acceso por teléfono, roles y cambio de contraseña): **[docs/GUIA-COORDINADORES.md](docs/GUIA-COORDINADORES.md)**.

Mientras `SUPABASE.url` esté vacío, la web sigue funcionando en modo demo sin romperse.

---

## Roles

| Rol | Puede |
| --- | --- |
| Público (sin cuenta) | Ver el sitio, proponer actividades y dejar intenciones de oración. |
| `coordinador` / `editor` | Publicar y editar todo el contenido desde el panel. |
| `admin` | Lo anterior + gestionar perfiles y ajustes. |
| `viewer` | Entra al panel pero solo lectura. |

Cambia el rol de una persona desde Supabase:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'correo@ejemplo.org');
```

---

## Personalizar

- **Textos, datos de contacto, redes y secciones visibles**: desde el panel, pestaña **Ajustes**. No hace falta tocar código.
- **Valores por defecto** (nombre, parroquia, frase de portada): [`js/config.js`](js/config.js).
- **Tipos de actividad y colores**: arreglo `CATEGORIES` en `js/config.js`.
- **Actividades recurrentes**: desde el panel, en cada actividad, campo **Se repite** (cada semana o primer domingo de cada mes) y **Comunidad asignada**.
- **Horario del Santísimo**: panel → **Santísimo**, una fila por comunidad y mes.
- **Colores, tipografía y sombras**: variables al inicio de [`assets/css/base.css`](assets/css/base.css).
- **Logo**: el emblema oficial ya está integrado en `assets/img/logo-mark.png`; el archivo original quedó en `logo-oficial.jpg`. Si cambia, reemplaza `logo-mark.png` y `favicon.png`.
- **Contenido inicial de Supabase**: opcional, [`supabase/seed.sql`](supabase/seed.sql).
- **Fotos y almacenamiento** (límites del plan gratis, compresión y enlaces de Drive): **[docs/FOTOS-Y-ALMACENAMIENTO.md](docs/FOTOS-Y-ALMACENAMIENTO.md)**.
- **Instalar como app o generar APK**: **[docs/APK.md](docs/APK.md)**.

Más detalles para crecer el proyecto sin romper el calendario: **[docs/PERSONALIZAR.md](docs/PERSONALIZAR.md)**.

---

## Estructura

```
cartelera-pastoral/
├── index.html                 Punto de entrada
├── assets/
│   ├── css/
│   │   ├── base.css           Tokens, tipografía, botones, formularios
│   │   ├── app.css            Cabecera, portada, tarjetas, pie, modales
│   │   ├── calendar.css       Calendario, agenda, impresión
│   │   └── admin.css          Panel de administración
│   └── img/                   Logo y favicon
├── js/
│   ├── config.js              Configuración, categorías, secciones, Supabase
│   ├── store.js               Datos: modo demo y Supabase
│   ├── seed.js                Datos de ejemplo
│   ├── recurrence.js          Reglas de repetición (semanal / primer domingo)
│   ├── ui.js                  Cabecera, pie, modales, toasts
│   ├── cards.js               Tarjetas y detalles reutilizables
│   ├── utils.js               Fechas, formatos, .ics, imágenes
│   ├── icons.js               Iconos SVG
│   ├── router.js              Rutas por hash
│   ├── app.js                 Arranque y navegación
│   └── views/                 Una vista por sección + panel (incluye fotos por comunidad)
├── supabase/
│   ├── schema.sql             Tablas, permisos (RLS), realtime, storage
│   └── seed.sql               Contenido inicial opcional
└── docs/                      Guías de despliegue, Supabase y personalización
```

Las vistas se cargan por ruta (`#/calendario`, `#/avisos`, `#/santisimo`, …). Agregar una sección nueva no toca las demás.

---

## Datos por confirmar

Estos datos quedaron como marcadores o con un valor razonable; se pueden cambiar en el panel **Ajustes** o en el contenido:

- [x] **Logo oficial**: integrado en la cabecera, el pie y el favicon.
- [x] **Hora de la misa parroquial**: domingos a las 5:00 p. m. (primer domingo del mes).
- [x] **Rotación de comunidades** de las misas de viernes: cargada para noviembre y diciembre.
- [ ] **Teléfono y WhatsApp** generales de la pastoral (se dejaron vacíos para no publicar datos falsos).
- [ ] **Horario del Santísimo** de los próximos meses (el de noviembre ya está cargado).
- [x] Nombres y teléfonos de los **10 coordinadores** actuales en **Contactos**.
- [ ] **Correos** de los coordinadores, si se prefieren cuentas con correo real en lugar de teléfono.

---

## Notas de seguridad

- La **anon key** de Supabase es pública por diseño. La protección real está en las políticas RLS incluidas en `schema.sql`: el público solo lee lo aprobado y solo los coordinadores escriben.
- Las propuestas de actividades y las intenciones de oración se guardan como **pendientes** y no se publican hasta que un coordinador las aprueba.
- En modo demo no hay seguridad real: es solo para probar. No publiques datos sensibles en ese modo.
- El formulario público incluye una trampa anti-spam simple. Para grupos grandes, considera activar CAPTCHA en Supabase o moderar con más frecuencia.

---

## Costos

- **GitHub Pages**: gratis para repositorios públicos.
- **Supabase**: plan gratuito suficiente para una pastoral (500 MB de base de datos, 1 GB de archivos, usuarios ilimitados en el plan free). Revisa los límites vigentes en su sitio.

---

Hecho para caminar juntos como familia. Si algo no encaja, se puede cambiar: cada sección está separada para que el calendario siga siendo el centro.
