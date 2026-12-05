# WOD largo v5

PWA para generar, crear, planificar y compartir WODs largos (10 a 90 min). Sin compilación: HTML + CSS + JavaScript.

## Qué hace
- **Entrenar** (4 pasos): tiempo exacto con ruleta, formato, nivel y cargas Rx, y material con tus pesos reales.
- **WOD**: análisis del motor (puntuación, duración estimada, avisos), calentamiento arriba, y edición (quitar, cambiar o añadir ejercicios, subir o bajar repeticiones).
- **Crear a mano**: formato, minutos y ejercicios elegidos por ti; el motor también lo analiza.
- **Calendario**: cada WOD con fecha aparece en su día; puedes planificar un WOD en cualquier día.
- **Historial**, **Clásicos** (Cindy, Fran, Murph...) y **Temporizador** (cuenta atrás, pitidos, EMOM e intervalos).
- **Sincronización con tu pareja** (Supabase): WODs, calendario y resultados compartidos.

## El motor experto: qué reglas aplica
1. Formatos: AMRAP, EMOM, por tiempo (rondas o descendente), chipper e intervalos.
2. Modalidades (plantilla MGW de CrossFit): cardio, gimnásticos y levantamiento. Avisa si solo hay una.
3. Redundancia: avisa si dos movimientos seguidos cargan el mismo patrón y evita repetir los de tus últimos WODs.
4. Agarre: avisa si se acumula demasiado (dominadas, peso muerto, kettlebell, carries).
5. Calibración: estima el ritmo por movimiento y ajusta las repeticiones para que el WOD encaje en el tiempo (por tiempo: cerca del cap; AMRAP: 4 a 6 rondas según nivel; EMOM: unos 42 s por estación).
6. Cargas: elige solo pesos que tienes y avisa si la carga es alta para muchas repeticiones.
Importante: es un motor de reglas, no una IA conversacional. Los ritmos por movimiento son estimaciones y se pueden ajustar en `engine.js` (`PACE`).

## Paso 1: probar en Windows
1. Descomprime la carpeta, abre una terminal dentro y ejecuta `python -m http.server 8080`.
2. Abre `http://localhost:8080`.

## Paso 2: subirlo a GitHub Pages (iPhone)
1. Abre `github.com/Francisloopez/Crossfit/upload/main` y sube **todos** los archivos descomprimidos (`index.html`, `style.css`, `data.js`, `engine.js`, `app.js`, `sw.js`, `manifest.json`, `README.md`, `icon-*.png`).
2. Pulsa **Commit changes**. Borra el antiguo `gen.js` del repo (ya no se usa).
3. Espera a que Acciones muestre la palomita verde y abre la web dos veces.

## Paso 3: sincronizar con tu pareja (Supabase)
1. Crea una cuenta y un proyecto gratis en supabase.com.
2. En **SQL Editor** ejecuta esto:
```sql
create table wods (room text not null, id text not null, data jsonb not null, u bigint not null, primary key (room, id));
alter table wods enable row level security;
create policy "solo mi sala" on wods for all
  using (room = (current_setting('request.headers', true)::json ->> 'x-room'))
  with check (room = (current_setting('request.headers', true)::json ->> 'x-room'));
```
3. En **Project Settings → API** copia la **Project URL** y la clave **anon public**.
4. En la app: pestaña Entrenar, paso 1, **Ajustes**. Pon tu nombre, la URL, la clave y pulsa **Generar código**.
5. En el móvil de tu pareja pon la misma URL, la misma clave y **el mismo código**, y su propio nombre.
6. Pulsa **Sincronizar ahora**. Después sincroniza solo al abrir la app y al guardar.
Seguridad: el código de pareja funciona como contraseña; no lo compartas. Si dos personas editan el mismo WOD a la vez, gana el último cambio.

## Notas
- Los datos de versiones anteriores no se migran: esta versión guarda en una clave nueva.
- Si cambias archivos y el iPhone sigue mostrando lo anterior, sube el número de `C='wod-v5'` en `sw.js`.
