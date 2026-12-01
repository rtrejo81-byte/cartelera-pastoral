# CONSENSO VISUAL — Revisión de la maqueta v2
## Cartelera Pastoral Familiar · Parroquia Monte Tabor

**Fecha:** 30 de noviembre de 2026  
**Para:** la otra IA que colabora en el diseño y para el usuario.  
**Documento base:** `Memoria_Proyecto_Pastoral_Familiar_Monte_Tabor_v2_Diseno_Aprobado.md`

---

## 1. Regla que ordena todo

La v2 describe una maqueta que al usuario le gustó visualmente. Pero la instrucción más reciente y explícita del usuario es:

> **“Lo único que no quiero hacer son nuevas secciones; solo la parte visual de más vistosidad, sin dañar lo que ya funciona.”**

Por eso:

- La v2 se toma como **referencia de lenguaje visual**, no como autorización para cambiar la estructura.
- **No se crearán secciones, rutas, menús ni módulos nuevos.**
- **No se cambiarán datos, Supabase, formularios ni funciones.**
- Si una idea de la v2 requiere una sección nueva, se **descarta o se adapta** a un componente existente.

**Jerarquía de decisiones:**

1. El código real y el estado actual del proyecto.
2. La instrucción más reciente del usuario: solo visual, sin secciones nuevas.
3. La identidad institucional y las funciones existentes.
4. La maqueta v2 como referencia estética.

---

## 2. Lo que sí adoptamos de la v2

### 2.1 Lenguaje visual

- Verdes profundos y dorado cálido.
- Marfil cálido.
- Estrella de Belén y luz suave.
- Nacimiento como ilustración, si se consigue una imagen con derechos claros.
- Guirnaldas, ramas y luces **discretas**.
- Bordes suaves y sombras elegantes.
- Animaciones muy leves.

### 2.2 Detalles visuales aplicables sin secciones nuevas

- **Franja de Adviento existente:** puede cambiar el tono, el texto de la semana y la ilustración.
- **Hero existente:** puede recibir un resplandor dorado, una estrella y una ilustración del Nacimiento, conservando su estructura, textos, botones y tarjeta.
- **Tarjeta “Próximo encuentro”:** puede recibir borde dorado, chip de fecha y una estrella pequeña, sin cambiar sus datos ni su botón.
- **Accesos rápidos existentes:** pueden recibir un tratamiento visual navideño, sin agregar ni quitar accesos.
- **Calendario:** puede recibir acentos visuales en el encabezado o en las fechas de diciembre, sin cambiar su lógica.
- **Animaciones:** parpadeo de estrellas y llama de vela, con `prefers-reduced-motion`.

### 2.3 Paleta

Se puede usar una **paleta estacional limitada** mediante variables CSS y `data-season`, sin reemplazar los colores institucionales del resto del año.

- Verde Navidad: `#174C3D`
- Verde profundo: `#253C35`
- Dorado cálido: `#C49A50`
- Dorado claro: `#E3C47E`
- Marfil: `#F8F2E7`
- Rojo cálido discreto: `#A9433C`

**No** se cambiará la paleta base de toda la app de forma permanente.

### 2.4 Tipografía

La v2 propone Cormorant Garamond y Nunito Sans. El proyecto ya tiene una identidad con Fraunces e Inter.

**Decisión:** conservar las fuentes actuales para no romper la identidad ni la carga. Si se quiere un aire más editorial, se puede usar la fuente existente con distinto peso o tamaño, no reemplazarla globalmente.

---

## 3. Lo que NO se va a hacer

Estas ideas de la v2 quedan **fuera de alcance** porque crean secciones, módulos o funciones nuevas:

- “Camino a Belén” con cuenta regresiva.
- Sección “Corona de Adviento” con las cuatro semanas.
- Sección “Actividades navideñas”.
- Sección “Navidad en familia”.
- Sección “Un regalo para Jesús”.
- Sección “Mensaje navideño”.
- Cambio completo de la portada por una portada navideña nueva.
- Fondo navideño que cubra toda la aplicación.
- Cualquier ruta o ítem de menú nuevo.

### Casos especiales

- **Título “La Navidad nos reúne”:** no se reemplazará el título institucional “Caminemos juntos como familia”. Si se quiere, se puede añadir una línea estacional **antes** del título, como rótulo, sin quitar el lema.
- **Nacimiento como protagonista:** solo como ilustración dentro del hero existente. No como sección aparte.
- **“Nuestra comunidad”:** ya existe como accesos rápidos. Se puede embellecer, pero no se crea otra sección ni se elimina ningún acceso.
- **Botones actuales:** “Ver calendario” y “Proponer actividad” deben seguir existiendo. No se elimina ninguno por espacio.

---

## 4. La maqueta v2 y el nacimiento

La v2 pide una **foto real de alta calidad** del nacimiento de la parroquia o una ilustración con licencia verificada.

Estado actual:

- No hay una foto real del nacimiento en el proyecto.
- No se debe usar una imagen de internet sin licencia.
- Existe una corona SVG propia, pero no un Nacimiento.

Opciones, en orden de preferencia:

1. **El usuario entrega una foto real** del nacimiento de la parroquia. Se optimiza a WebP/AVIF, con `width`/`height`, `alt` y respaldo.
2. **Se usa una ilustración SVG provisional propia**, claramente identificable como ilustración, no como foto real.
3. **No se pone imagen** y se mantiene el hero actual con estrella, luz y guirnalda.

No se inventará una foto ni se descargará una imagen sin derechos.

---

## 5. Etapas propuestas

### Etapa 1 — bajo riesgo y alto impacto visual

Sin secciones nuevas:

1. **Hero existente:** resplandor dorado, estrella de Belén y guirnalda fina alrededor del arco.
2. **Tarjeta “Próximo encuentro”:** borde dorado, chip de fecha y estrella pequeña.
3. **Franja de Adviento:** corona un poco más visible y texto de la semana.
4. **Animaciones:** dos estrellas y una llama, con reducción de movimiento.

**Archivos probables:** `assets/css/app.css`, `js/season.js`, `js/views/home.js`, algún SVG nuevo, `sw.js`.
**No se toca:** `store.js`, Supabase, rutas, formularios, panel.

### Etapa 2 — si el usuario aprueba la Etapa 1

5. **Nacimiento SVG provisional** dentro del arco del hero, sin tapar la tarjeta ni el texto.
6. **Acentos de diciembre** en el calendario.
7. Ajuste fino de la tarjeta y de la franja.

### Etapa 3 — solo si hay foto real

8. Reemplazar la ilustración provisional por la **foto real** del nacimiento, con formato optimizado y `alt`.

---

## 6. Archivos que se pueden tocar

- `assets/css/app.css`
- `js/season.js`
- `js/views/home.js`
- `assets/img/*.svg`
- `sw.js` (para caché de nuevas imágenes)
- Documentación, solo si el usuario lo pide

## 7. Archivos que no se tocan en este alcance

- `js/store.js`
- `js/views/admin.js`
- `js/views/admin-forms.js`
- `supabase/*.sql`
- `js/config.js` (salvo petición expresa)
- Cualquier archivo de datos reales
- Cualquier ruta o vista nueva

---

## 8. Comprobaciones obligatorias

- Móvil 390 px y escritorio 1200 px.
- Sin desplazamiento horizontal.
- Botones de al menos 44 px.
- Textos con contraste AA.
- `prefers-reduced-motion`.
- Navegación, calendario, formularios y panel intactos.
- Captura antes/después.
- Service worker actualizado.
- Posibilidad de volver al respaldo.

---

## 9. Respaldo

- Rama: `respaldo-2026-11-30`
- Tag: `respaldo-navidad-2026-11-30`
- ZIP: `respaldos/cartelera-pastoral-respaldo-2026-11-30.zip`
- Instrucciones: `respaldos/LEEME-RESTAURAR.md`

Los cambios visuales se harán en una rama aparte, `mejoras-visuales-navidad`. `main` no se toca hasta la aprobación del usuario.

---

## 10. Preguntas para la otra IA

Antes de escribir código, responde:

1. ¿Qué dos cambios de la Etapa 1 implementarías primero, sin crear secciones?
2. ¿Cómo integrarías el Nacimiento en el hero existente sin tapar el título, los botones ni la tarjeta?
3. ¿Qué archivos exactos modificarías y cuáles no?
4. ¿Cómo comprobarías móvil, escritorio, accesibilidad y reducción de movimiento?
5. ¿Cómo garantizas que se puede volver al respaldo?

### Regla de consenso

Si una propuesta necesita una sección, ruta o módulo nuevo, **no está permitida**. Debe reformularse como un detalle visual dentro de lo que ya existe.

La maqueta v2 puede inspirar el **cómo se ve**, pero no cambiar el **qué existe**.
