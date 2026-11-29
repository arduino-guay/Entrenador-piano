## 1. Arquitectura Lógica (Desacoplada del UI)

En aplicaciones musicales web, el error más común es atar el reloj musical al ciclo de renderizado de React/Vue (`requestAnimationFrame` o `setInterval`). Para que el metrónomo, el modo continuo y la detección MIDI sean precisos, conviene dividir la aplicación en **4 capas**:

```
┌──────────────────────────────────────────────────────────────────────┐
│ 1. CAPA DE PRESENTACIÓN (UI & Visualización)                         │
│    - Controles de estudio, selector de manos, paleta de 7 colores    │
│    - Visor de Partitura (OSMD / VexFlow) + Overlay SVG (líneas vert.)│
│    - Teclado Virtual en pantalla + Metrónomo visual                  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ Estado reactivo / Eventos
┌──────────────────────────────────▼───────────────────────────────────┐
│ 2. MOTOR DE ENTRENAMIENTO (Core Domain & State Machine)              │
│    - Timeline normalizado (eventos ordenados por tick/tiempo)        │
│    - Detección de puntos de encuentro bimanuales                     │
│    - Máquina de estados: Modo Espera / Modo Continuo / Preview       │
│    - Evaluador MIDI (acordes completos, ventana tolerancia en ms)    │
└───────────────┬──────────────────────────────────┬───────────────────┘
                │                                  │
┌───────────────▼────────────────┐ ┌───────────────▼───────────────────┐
│ 3. CAPA DE HARDWARE & AUDIO    │ │ 4. CAPA DE DATOS Y PERSISTENCIA   │
│    - Web MIDI Service          │ │    - Parser MusicXML (.xml/.mxl)  │
│    - Web Audio Scheduler       │ │    - IndexedDB (partituras)       │
│      (Lookahead clock)         │ │    - LocalStorage (7 colores,cfg) │
└────────────────────────────────┘ └───────────────────────────────────┘

```

### Piezas clave de la arquitectura:

1. **Timeline Musical Normalizado (Modelo Interno):** Al cargar un MusicXML, no se consulta el DOM/SVG en cada pulsación MIDI. Se extrae una estructura en memoria indexada por posición temporal (*beats* / *ticks*), donde cada nodo sabe qué notas pertenecen a la mano derecha, cuáles a la izquierda y si existe **simultaneidad bimanual**.
2. **Capa Overlay SVG para Puntos de Encuentro:** En lugar de modificar internamente las entrañas del renderizador de partituras para dibujar las líneas verticales entre pentagramas, se superpone una capa `<svg>` sincronizada con las coordenadas `(x, y)` de las notas renderizadas para trazar las líneas verticales de color con total libertad visual.
3. **Reloj de Audio con *Lookahead* (Web Audio API):** Para el modo continuo, la previsualización y el metrónomo con subdivisiones, se utiliza el patrón clásico de *Web Audio Lookahead Scheduler* (un timer ligero programa eventos ligeramente por delante en el reloj de hardware `AudioContext.currentTime`, evitando cualquier deriva rítmica).

---

## 2. Stack Tecnológico y Librerías Recomendadas

| Área | Librería / Estándar | Por qué encaja con el SRS |
| --- | --- | --- |
| **Framework UI + Build** | **Vite + React + TypeScript** | Genera un bundle estático puro listo para GitHub Pages/Netlify/Cloudflare. TypeScript aporta seguridad en el modelado de eventos musicales y MIDI. |
| **Renderizado MusicXML** | **OpenSheetMusicDisplay (OSMD)** *(sobre VexFlow)* | Es el estándar de facto en web para renderizar MusicXML directamente a SVG/Canvas. Soporta gran pentagrama, cursor nativo, coloreado individual de notas (`noteheadColor`) y lectura de coordenadas de cada nota en pantalla. |
| **Descompresión `.mxl**` | **JSZip** | Permite abrir archivos `.mxl` (MusicXML comprimido) directamente en el navegador en unas pocas líneas de código. |
| **Entrada MIDI** | **Web MIDI API nativa** (o wrapper ligero **WebMidi.js**) | La API nativa (`navigator.requestMIDIAccess()`) es muy sencilla para filtrar `Note On` (`0x90` con `velocity > 0`). Usar la API nativa con un pequeño servicio propio evita dependencias pesadas y facilita el filtrado de mensajes *Active Sensing* (`0xFE`). |
| **Síntesis de Piano y Metrónomo** | **Web Audio API** + **smplr** (o **Tone.js**) | **`smplr`** es una librería moderna, ultraligera y sin dependencias que carga muestras de piano (SoundFonts) sobre Web Audio API con excelente sonido y mínima latencia. El metrónomo puede sintetizarse con osciladores nativos de Web Audio (`OscillatorNode` + `GainNode`) para precisión absoluta en subdivisiones. |
| **Estado Global** | **Zustand** | Muy ligero y rápido; ideal para sincronizar el estado de teclas pulsadas/esperadas entre el motor MIDI y el teclado virtual sin provocar re-renderizados innecesarios en toda la partitura. |
| **Persistencia Local** | **idb-keyval** + `localStorage` | `idb-keyval` (wrapper mínimo sobre IndexedDB) guarda los archivos MusicXML subidos por el usuario sin límites estrictos de tamaño, mientras `localStorage` guarda el mapa de 7 colores y ajustes de metrónomo. |
| **Estilos / Responsive** | **Tailwind CSS** | Facilita diseñar una interfaz limpia en *landscape* para tablets Android con botones táctiles amplios (`min-h-11 min-w-11`). |

---

## 3. Detalles de Implementación Críticos para el MVP

### A. Coloreado de 7 Notas sin Alteraciones (RF-04)

* Al recorrer las notas parseadas del MusicXML, se toma únicamente el atributo `step` (`C`, `D`, `E`, `F`, `G`, `A`, `B`) ignorando `alter` (`+1`, `-1`) y `octave`.
* Se consulta el diccionario de 7 colores del usuario y se aplica tanto al `notehead` en OSMD como opcionalmente a las guías del teclado virtual.

### B. Líneas Verticales de Encuentro Bimanual (RF-03)

1. Durante la construcción del *Timeline*, se agrupan los eventos por instante de inicio (*onset time*). Si un grupo contiene al menos una nota en `staff 1` (mano derecha) y al menos una nota en `staff 2` (mano izquierda), se marca como `isBimanualSync = true`.
2. Tras cada renderizado o redimensionado de pantalla en OSMD, se obtienen las coordenadas X e Y de la nota superior e inferior de ese instante y se dibuja una línea vertical (`<line>`) en el SVG superpuesto.

### C. Teclado Virtual de Alta Velocidad (RF-06)

* Construirlo como un **componente SVG propio** (por ejemplo, rango configurable de 61 o 88 teclas, o autoajustado al rango de la partitura).
* Al ser SVG con atributos `data-midi="60"`, las actualizaciones de teclas pulsadas/esperadas pueden aplicarse directamente mediante clases CSS o estado atómico, logrando una respuesta instantánea (< 5 ms) al tocar el piano en tablet Android o PC.

### D. Consideración Específica para Tablet Android

* **Wake Lock API (`navigator.wakeLock.request('screen')`):** Muy recomendable incluirla mientras una sesión de práctica esté activa para evitar que la pantalla de la tablet Android se apague automáticamente mientras el alumno lee la partitura sin tocar la pantalla.
* **Desbloqueo de `AudioContext`:** Mostrar un botón claro de *"Iniciar / Conectar Piano"* que inicialice tanto `AudioContext.resume()` como `navigator.requestMIDIAccess()` en un mismo gesto del usuario.

---

## 4. Estructura de Carpetas Sugerida

```text
src/
├── core/
│   ├── musicxml/        # Parser MusicXML/MXL y constructor del Timeline normalizado
│   ├── engine/          # Máquina de estados (Espera, Continuo, Preview) y evaluador MIDI
│   ├── audio/           # Scheduler Web Audio, sintetizador de piano (smplr) y metrónomo
│   └── midi/            # Servicio Web MIDI API y filtro de mensajes Note On
├── store/               # Estado global (Zustand) y persistencia (IndexedDB / LocalStorage)
├── components/
│   ├── ScoreViewer/     # Wrapper de OSMD + capa SVG de puntos de encuentro bimanuales
│   ├── VirtualKeyboard/ # Piano SVG interactivo (notas esperadas vs. pulsadas)
│   ├── Metronome/       # Indicador visual de pulso y subdivisiones
│   └── Controls/        # Transporte, BPM, manos, bucle de compases y editor de 7 colores
└── assets/
    └── library/         # Partituras MusicXML predefinidas incluidas en el bundle estático

```
