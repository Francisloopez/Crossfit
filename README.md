# WOD largo

PWA minimalista para generar chippers, AMRAP y EMOM de 20, 30 o 40 minutos.
Sin dependencias ni compilación: HTML + CSS + JavaScript.

## Qué hace (v1)
- Eliges material, nivel (principiante, intermedio, avanzado), tiempo y formato.
- Genera un WOD equilibrado: nunca repite el mismo grupo muscular seguido.
- Lo guardas como favorito y lo marcas como hecho (con fecha).
- Los datos se guardan en el móvil (`localStorage`) y se pueden exportar a JSON.

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página |
| `style.css` | Diseño claro y minimalista |
| `gen.js` | Lógica del generador y lista de movimientos |
| `app.js` | Interfaz, favoritos, hechos, exportar |
| `manifest.json`, `sw.js`, `icon-*.png` | Lo que convierte la web en app instalable |

## Paso 1: probarla en Windows
1. Descomprime la carpeta `wod-app`.
2. Abre una terminal dentro de la carpeta.
3. Arranca un servidor local: `python -m http.server 8080` (o `npx serve`).
4. Abre `http://localhost:8080` en el navegador.

## Paso 2: instalarla en el iPhone
Safari solo permite instalar y usar sin conexión una PWA servida por HTTPS. La opción más simple y gratuita es GitHub Pages:
1. Crea un repositorio nuevo en GitHub y sube el contenido de la carpeta (los archivos en la raíz).
2. En el repositorio: Settings → Pages → Branch `main` → carpeta `/ (root)` → Save.
3. Espera un minuto y abre la URL `https://TU-USUARIO.github.io/NOMBRE-REPO/` en Safari del iPhone.
4. Botón Compartir → Añadir a pantalla de inicio.

Para una prueba rápida sin HTTPS: con el servidor del Paso 1 y el iPhone en la misma wifi, abre `http://IP-DE-TU-PC:8080` en Safari (funciona, pero no se puede instalar ni usar offline).

## Cómo ajustar cosas
- Añadir o quitar movimientos: lista `MOVES` en `gen.js` (nombre, grupo, material, nivel mínimo, unidad, repeticiones base).
- Cambiar la dificultad: `MULT` y los factores de repeticiones en `generate()`.
- Colores: variables al principio de `style.css`.
- Si cambias archivos y el iPhone sigue mostrando lo anterior, sube el número de `C='wod-v1'` en `sw.js`.

## Próximas iteraciones posibles
- Sincronizar favoritos y WODs hechos con tu pareja (Supabase).
- Importar JSON, editar WODs, temporizador integrado, historial con estadísticas.

## Novedades v2
- Formatos nuevos: rondas por tiempo y descendente (21-15-9), además de chipper, AMRAP y EMOM.
- Más de 45 movimientos (gimnásticos, olímpicos, carries, cardio) filtrados por material y nivel. Anillas añadidas al material.
- Pestaña Clásicos: Cindy, Mary, Chelsea, Fran, Karen, Angie, Barbara, Helen, Nancy, Annie, DT y Murph, en versión Rx (avanzado) o escalada.
- Temporizador a pantalla completa con cuenta atrás de 10 s, pitidos y aviso por minuto en EMOM.
- Calentamiento sugerido según los movimientos del WOD.
- Al marcar un WOD como hecho puedes apuntar resultado y esfuerzo (1-10); estadísticas en la pestaña Hechos.
- Compartir/copiar el WOD como texto.
Para actualizar GitHub: sube de nuevo todos los archivos (reemplazan a los anteriores).

## Novedades v3
- Diseño nuevo: paneles de color por formato, números grandes y barra de navegación flotante.
- Niveles: Escalado, Intermedio y Rx. Cada movimiento con barra, mancuerna, kettlebell, balón o cajón lleva su carga (Escalado 60 %, Intermedio 80 %, Rx 100 %). Selector de cargas Rx para hombre o mujer.
- Formatos en este orden: AMRAP, EMOM, Por tiempo (rondas o descendente) y Chipper.
