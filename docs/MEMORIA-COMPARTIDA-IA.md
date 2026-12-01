# MEMORIA COMPARTIDA DEL PROYECTO
## Cartelera de la Pastoral Familiar — Parroquia Monte Tabor

**Fecha de esta memoria:** 30 de noviembre de 2026  
**Destinatario:** otra IA que colabore en el diseño visual.  
**Propósito:** que ambas IAs trabajemos con el mismo contexto, sin suposiciones y sin romper lo que ya funciona.

> **Revisión de la maqueta v2:** ver `CONSENSO-VISUAL-V2.md`. La v2 se toma como referencia visual; **no autoriza secciones nuevas**.

> **Regla que prevalece sobre todo lo demás:** el trabajo pendiente es **solo visual**.  
> **No se crearán secciones nuevas, rutas nuevas, módulos nuevos ni cambios de datos.**  
> Si una propuesta necesita una sección nueva, se rechaza o se adapta a un componente que ya existe.

---

## 1. Estado actual del proyecto

- **Sitio:** https://rtrejo81-byte.github.io/cartelera-pastoral/
- **Repositorio:** `rtrejo81-byte/cartelera-pastoral`
- **Rama principal:** `main`
- **Último commit estable:** `4077c29` — “Prepara ilustraciones de Navidad, Reyes y Candelaria”
- **Tipo de proyecto:** sitio estático, sin framework ni build. HTML + módulos ES nativos + CSS.
- **Despliegue:** GitHub Pages.
- **Datos:** Supabase (Postgres, Auth, Realtime, Storage). La web también puede funcionar en modo demo con `localStorage`.
- **PWA:** manifest y service worker activos. Caché actual: `pf-cartelera-v8`.
- **Estado de la fecha:** 30 de noviembre de 2026, en **Adviento**. La web ya muestra la franja de Adviento y la corona.

### Respaldo del punto estable

Antes de cualquier cambio visual se creó:

- Rama: `respaldo-2026-11-30`
- Tag: `respaldo-navidad-2026-11-30`
- ZIP: `respaldos/cartelera-pastoral-respaldo-2026-11-30.zip`
- Instrucciones: `respaldos/LEEME-RESTAURAR.md`

**Importante:** los cambios visuales deben hacerse en una rama aparte, por ejemplo `mejoras-visuales-navidad`. `main` no se toca hasta que el usuario apruebe el resultado.

---

## 2. Identidad visual que se debe conservar

- Fondo crema/marfil.
- Verde profundo y verde bosque como colores principales.
- Dorado cálido y terracota como acentos.
- Tipografía serif elegante en títulos y sans legible en textos.
- Tarjetas redondeadas, sombras suaves, espacios amplios.
- Estilo limpio, cálido, sobrio, familiar y parroquial.
- **No** debe parecer una página comercial ni un sitio navideño genérico.
- La web debe seguir sintiéndose de Monte Tabor, no una plantilla.

### Paleta base existente

- Crema: `#FBF7F0`
- Papel: `#FFFFFF`
- Verde: `#1F4D42`
- Verde profundo: `#12332C`
- Terracota: `#C0643C`
- Dorado: `#C9913F`
- Texto: `#17322C`

---

## 3. Funcionalidades que ya existen y no se deben romper

- Inicio con hero, próximo encuentro, accesos rápidos y agenda.
- Calendario con vista mes/agenda, filtros por comunidad y categorías.
- Avisos.
- Compartir: muro de mensajes y videos.
- Compartir QR.
- Comunidad.
- Recursos.
- Cumpleaños y aniversarios, con comunidad y filtro público.
- Galería de álbumes y visor de fotos.
- Fotos por comunidad.
- Santísimo.
- Contactos.
- Oración.
- Proponer actividad.
- Panel de coordinadores con login por teléfono, CRUD, aprobaciones, ajustes, almacenamiento y contraseña.
- Notificaciones del navegador y onboarding al instalar.
- Novedades flotantes desde la última visita.
- Corazones en fotos con contador.
- Contador de dispositivos en línea, solo en el Resumen del panel.
- Actualización automática de contenido y versión.
- PWA instalable.
- Manual de coordinadores en PDF.

**Nada de esto se elimina, oculta ni se cambia de comportamiento por un rediseño visual.**

---

## 4. Lo visual que ya está implementado

Existe un sistema estacional en `js/season.js`:

- Detecta automáticamente:
  - Adviento: desde el domingo entre el 27 de noviembre y el 3 de diciembre hasta el 24 de diciembre.
  - Navidad: 25 de diciembre al 5 de enero.
  - Reyes Magos: 6 de enero al 1 de febrero.
  - Candelaria: 2 al 8 de febrero.
- Muestra una franja solo en la portada, con:
  - Texto y color litúrgico.
  - Una ilustración SVG por temporada.
  - Enlace a las actividades.
- Añade una línea fina de color litúrgico en el encabezado de todas las páginas.
- Ilustraciones actuales:
  - `assets/img/adviento-corona.svg`
  - `assets/img/navidad-estrella.svg`
  - `assets/img/reyes-coronas.svg`
  - `assets/img/candelaria-vela.svg`
- Tiene un patrón de estrellas muy tenue solo en la franja, no en toda la página.
- La franja se oculta automáticamente al terminar Candelaria.

Esto ya funciona. Cualquier propuesta visual debe **extenderlo o convivir con ello**, no duplicarlo.

---

## 5. Alcance permitido y alcance prohibido

### Permitido

- Ajustar CSS de componentes existentes.
- Añadir decoración SVG ligera.
- Dar más presencia visual al hero, sin cambiar su estructura.
- Detalles sutiles en la tarjeta del próximo encuentro.
- Estrellas, destellos, guirnaldas discretas, coronas, velas, luz dorada.
- Microanimaciones suaves con `prefers-reduced-motion`.
- Acentos estacionales en encabezados de secciones existentes.
- Reescribir textos visuales existentes si el usuario lo aprueba.
- Agregar ilustraciones propias, sin derechos de autor problemáticos.

### Prohibido

- Crear secciones nuevas.
- Crear rutas nuevas.
- Agregar ítems al menú.
- Cambiar la navegación.
- Crear countdown, “Camino a Belén”, “Un regalo para Jesús”, “Mensaje navideño” u otras secciones del documento de memoria.
- Poner una imagen de fondo que cubra toda la app.
- Reemplazar el hero por una portada completamente nueva.
- Cambiar datos, eventos, fechas o contenido real.
- Modificar Supabase, RLS, SQL, credenciales o Storage.
- Cambiar el comportamiento del calendario, formularios, notificaciones, likes o panel.
- Usar imágenes externas sin licencia comprobada.
- Agregar dependencias nuevas innecesarias.
- Cambiar el lema “Caminemos juntos como familia”.

---

## 6. Revisión del documento de memoria navideña

El documento `Memoria_Proyecto_Pastoral_Familiar_Monte_Tabor_DeepSeek.md` propone un rediseño amplio. Se revisó y se concluye:

### Ideas que sí se pueden rescatar, adaptándolas a lo visual

- **Nacimiento de Jesús:** solo como ilustración decorativa dentro del hero existente, nunca como sección ni fondo completo.
- **Estrella de Belén:** como detalle gráfico.
- **Ramas, guirnaldas y luces:** detalles discretos.
- **Corona y velas:** ya existe; se puede hacer más visible.
- **Más protagonismo al calendario:** solo con acentos visuales, sin tocar su lógica.

### Ideas que quedan fuera

- Portada navideña completa con cambio de título.
- “Camino a Belén” con cuenta regresiva.
- Sección “Corona de Adviento” con las cuatro semanas.
- Sección “Actividades navideñas”.
- Sección “Navidad en familia”.
- Sección “Un regalo para Jesús”.
- Sección “Mensaje navideño”.
- Cualquier módulo nuevo.

### Módulo “Lecturas del Día”

El documento menciona un módulo de Lecturas del Día y una API de liturgia. **Ese módulo no existe en este repositorio.** No se debe asumir que forma parte del proyecto ni modificar nada relacionado.

---

## 7. Propuestas visuales para consensuar

Estas propuestas **no están aprobadas todavía**. Son opciones para discutir con el usuario.

### Nivel 1 — bajo riesgo (recomendado)

1. **Hero con luz de Navidad:** un resplandor dorado muy suave y una estrella detrás del arco existente.
2. **Detalle en la tarjeta del próximo encuentro:** borde dorado fino y una estrella pequeña en la esquina.
3. **Corona un poco más visible** en la franja de Adviento.

No cambia estructura, textos, datos ni comportamiento.

### Nivel 2 — medio

4. **Nacimiento SVG sutil:** una Sagrada Familia dibujada en línea, como marca de agua dentro del arco del hero, sin tapar la tarjeta.
5. **Estrellas en diciembre:** pequeñas estrellas doradas en las fechas de diciembre del calendario, sin alterar la lógica.
6. **Microanimaciones:** dos o tres estrellas que titilan y una llama que parpadea suavemente. Respetar `prefers-reduced-motion`.

### Nivel 3 — no recomendado por ahora

- Fondo navideño general.
- Cambio completo de portada.
- Cualquier sección nueva.

---

## 8. Mapa técnico para la otra IA

### Archivos que probablemente se tocarían en una mejora visual

- `assets/css/app.css` — estilos visuales y estacionales.
- `js/season.js` — configuración de temporada.
- `js/views/home.js` — inserción de decoración en el hero, sin cambiar estructura funcional.
- `assets/img/*.svg` — ilustraciones nuevas.
- `sw.js` — agregar imágenes al caché y subir versión.
- `README.md` / documentación — solo si el usuario lo pide.

### Archivos que NO se deben tocar para este alcance

- `js/store.js`
- `js/views/admin.js`
- `js/views/admin-forms.js`
- `supabase/schema.sql` y migraciones
- `js/config.js` (salvo que el usuario lo pida)
- Cualquier archivo de datos reales

### Comprobaciones mínimas

- Sintaxis de los módulos modificados.
- Navegación por todas las rutas existentes.
- Calendario, formularios, login y panel.
- Móvil 390 px y escritorio 1200 px.
- Sin desplazamiento horizontal.
- Contraste legible.
- `prefers-reduced-motion`.
- Service worker actualizado.
- Captura antes/después.
- Revisar que no se haya roto la franja estacional ni la PWA.

---

## 9. Estado de SQL pendiente

Si el usuario todavía no los ha ejecutado, están pendientes:

- `supabase/add-birthday-community.sql`
- `supabase/add-photo-likes.sql`

No tienen relación con el rediseño visual. **No los ejecutes ni los modifiques sin autorización.**

---

## 10. Protocolo de trabajo entre las dos IAs

1. **Leer esta memoria y el código real antes de proponer.**
2. **No asumir** que el documento navideño autoriza secciones nuevas.
3. Presentar un diagnóstico breve:
   - qué archivo se tocaría,
   - qué se conserva,
   - qué riesgo existe.
4. Proponer **máximo dos cambios visuales por etapa**.
5. Esperar aprobación del usuario antes de modificar.
6. Trabajar en rama `mejoras-visuales-navidad`.
7. No tocar `main` hasta que el usuario apruebe.
8. Hacer captura antes y después.
9. Si algo falla, volver al respaldo.

### Regla de consenso

Si una propuesta de la otra IA incluye una sección nueva, una ruta nueva, una migración o un cambio de datos, debe detenerse y reformularse como un detalle visual dentro de un componente existente. La decisión del usuario es clara:

> “Lo único que no quiero hacer son nuevas secciones; solo la parte visual de más vistosidad, sin dañar lo que ya funciona.”

---

## 11. Cómo restaurar el respaldo

Desde la carpeta del proyecto:

```bash
git switch respaldo-2026-11-30
```

O, si se quiere devolver `main` a ese punto:

```bash
git switch main
git reset --hard respaldo-navidad-2026-11-30
git push origin main --force-with-lease
```

> La segunda opción reescribe `main`; usarla solo si el usuario decide descartar los cambios posteriores.

---

## 12. Criterio de aceptación

La mejora es aceptable solo si:

- Se siente más navideña y con más presencia visual.
- Sigue siendo elegante, sobria y legible.
- No crea secciones nuevas.
- No cambia la navegación.
- No rompe ninguna función existente.
- Funciona bien en teléfono.
- Respeta el movimiento reducido.
- Se puede retirar fácilmente al terminar la temporada.
- El usuario puede volver al respaldo sin perder nada.

---

## 13. Pregunta para la otra IA

Antes de escribir código, responde:

1. ¿Qué dos detalles visuales de bajo riesgo propones para la Etapa 1?
2. ¿Cómo los implementarías sin tocar datos, rutas ni funcionalidades?
3. ¿Qué archivos modificarías exactamente?
4. ¿Qué comprobarías en móvil y escritorio?
5. ¿Cómo garantizas que se puede volver al respaldo?

Con esas respuestas, las dos IAs podemos llegar a un consenso y el usuario decide.
