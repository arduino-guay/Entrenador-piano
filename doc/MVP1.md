# Plan del MVP — Entrenador Web de Piano

**Proyecto:** Entrenador web de piano (lectura a primera vista y coordinación bimanual)
**Arquitectura:** Aplicación web estática 100 % *client-side* (sin *backend*)
**Fecha:** 2026-11-22

---

## 1. Objetivo y resumen

Construir un entrenador web de piano, anónimo y local, para practicar lectura de partituras (MusicXML) y coordinación entre mano derecha (clave de sol) y mano izquierda (clave de fa).

El MVP se organiza en **dos hitos de entrega**:

- **Entrega 1 (Núcleo):** carga y parseo de MusicXML, construcción del *Timeline* normalizado, **modo espera** con evaluación MIDI por *Note On*, teclado virtual (con escala de la armadura), mapa de 7 colores por nota base con valores por defecto y selección de manos.
- **Entrega 2 (Evolución):** **modo continuo a tempo**, metrónomo con subdivisiones, **previsualización sonora** y **bucle de compases**.

El sonido se genera con **smplr** (muestras de piano SoundFont) para la reproducción del piano; el metrónomo y el transporte temporal usarán Web Audio API nativa.

---

## 2. Alcance por hitos

### 2.1 Entrega 1 — Núcleo

| Requisito | Descripción |
| --- | --- |
| RF-01.1 / RF-01.2 / RF-01.3 | Biblioteca integrada de ejercicios + carga de archivos `.musicxml`, `.xml` y `.mxl` + validación de tamaño/complejidad. |
| RF-02.1 | Renderizado del gran pentagrama (OSMD) con cursor/indicador de posición. |
| RF-02.2 | Velocidad configurable (BPM). |
| RF-02.3 | **Modo espera:** el cursor avanza al siguiente evento musical y se detiene hasta pulsar todas las notas requeridas. |
| RF-03 | Detección de puntos de encuentro bimanuales y línea vertical de color entre pentagramas. |
| RF-04 | Mapa de 7 colores por nota base (sin alteraciones ni octava) con valores por defecto: Do=marrón, Re=rojo, Mi=naranja, Fa=amarillo, Sol=verde, La=azul, Si=violeta. Personalización (RF-04.3) pospuesta. |
| RF-05.1 | Captura de dispositivos MIDI vía Web MIDI API. |
| RF-05.2 (espera) | Evaluación por *Note On*: exigir todas las notas del evento actual para avanzar. |
| RF-05.3 | Retroalimentación visual de acierto, error o nota pendiente. |
| RF-06 | Teclado virtual con teclas esperadas vs. pulsadas (aciertos/errores) y escala de la armadura (RF-06.2). |
| RF-07.1 | Selección de manos: `ambas`, `derecha`, `izquierda`. |

### 2.2 Entrega 2 — Evolución

| Requisito | Descripción |
| --- | --- |
| RF-02.4 | **Modo continuo a tempo:** avance según BPM evaluando notas en ventana de tolerancia (ms). |
| RF-02.5 | **Previsualización sonora** de la partitura o fragmento. |
| RF-05.2 (continuo) | Evaluación de notas esperadas dentro de ventana de tolerancia temporal. |
| RF-07.2 | **Bucle de compases** (compás inicio a compás fin). |
| RF-08 | Metrónomo visual y sonoro con subdivisiones. |
| RF-09 | **Impresión configurable:** compases por línea (RF-09.1) y conservación de notas coloreadas con estilos `@media print` (RF-09.2). |
| RNF-05 / D | *Wake Lock API* durante la sesión activa y botón único de "Iniciar / Conectar piano". |

### 2.3 Fuera del MVP (evolución posterior)

- Evaluación de duración de notas mediante *Note Off*.
- Evaluación de dinámica/velocidad (*Velocity*).
- Métricas y estadísticas detalladas de sesión.
- Personalización de los 7 colores (RF-04.3).

---

## 3. Stack tecnológico

| Área | Tecnología |
| --- | --- |
| Framework + build | Vite + React + TypeScript |
| Renderizado MusicXML | OpenSheetMusicDisplay (OSMD) sobre VexFlow |
| Descompresión `.mxl` | JSZip |
| Entrada MIDI | Web MIDI API nativa (sin wrappers pesados) |
| Sonido de piano | smplr (muestras SoundFont) |
| Estado global | Zustand |
| Persistencia | `localStorage` (ajustes) + `idb-keyval` (partituras importadas en IndexedDB) |
| Estilos | Tailwind CSS (orientación *landscape* y controles táctiles amplios) |
| Tipografía | Inter / Plus Jakarta Sans (system-ui) con `tabular-nums` para datos numéricos |
| Tests | Vitest |

---

## 4. Reglas de calidad de código (obligatorias)

1. **Idioma:** nombres de variables, constantes, funciones, clases, interfaces, tipos y rutas en **español**, claros y descriptivos.
2. **Sin números mágicos:** todo literal numérico con significado se extrae a constantes con nombre (p. ej. `CODIGO_MENSAJE_NOTE_ON`, `VENTANA_TOLERANCIA_DEFECTO_MS`, `CANTIDAD_NOTAS_NATURALES`).
3. **Documentación:** JSDoc en español en todas las funciones y métodos (propósito, parámetros, retorno/efectos) y comentarios en zonas no triviales (tiempos/subdivisiones, sincronización de coordenadas, filtrado MIDI, máquina de estados).
4. **Modularidad:** clases pequeñas y cohesivas o funciones puras/módulos especializados; archivos pequeños separados por responsabilidad.

---

## 5. Estructura de carpetas objetivo

```text
src/
├── core/
│   ├── constantes.ts                    # Constantes nombradas globales (sin números mágicos)
│   ├── tipos.ts                         # Tipos e interfaces del dominio
│   ├── notas/
│   │   └── nota.ts                      # Utilidades puras: nota base ↔ número MIDI ↔ color
│   ├── musicxml/
│   │   ├── analizadorMusicxml.ts        # Parseo XML a modelo interno
│   │   ├── descompresorMxl.ts           # Descompresión .mxl con JSZip
│   │   ├── validadorPartitura.ts        # Límites de tamaño/complejidad y errores claros
│   │   └── constructorTimeline.ts       # Timeline ordenado por onset + detección bimanual
│   ├── engine/
│   │   ├── maquinaEstados.ts            # Estados: Reposo / Espera / Continuo / Preview
│   │   ├── evaluadorMidi.ts             # Comparación esperado vs pulsado (Note On)
│   │   └── controladorPractica.ts       # Orquesta timeline + evaluador + selección de manos
│   ├── midi/
│   │   └── servicioMidi.ts              # Web MIDI API + filtrado de mensajes
│   └── audio/
│       ├── transporteAudio.ts           # Transporte temporal (Web Audio) (Entrega 2)
│       ├── sintetizadorPiano.ts         # Piano con smplr
│       └── metronomo.ts                 # Metrónomo con subdivisiones (Web Audio) (Entrega 2)
├── store/
│   ├── ajustes.ts                       # Zustand + localStorage (BPM, manos, tolerancia)
│   └── partituras.ts                    # idb-keyval (partituras importadas)
├── components/
│   ├── VisorPartitura/                  # Wrapper OSMD + overlay SVG de puntos de encuentro
│   ├── TecladoVirtual/                  # Piano SVG interactivo
│   ├── Controles/                       # Transporte, BPM, manos, carga, iniciar/conectar
│   ├── EditorColores/                   # Paleta de 7 colores (pospuesto: RF-04.3)
│   └── Metronomo/                       # Indicador visual (Entrega 2)
├── assets/
│   └── biblioteca/                      # Partituras MusicXML predefinidas
├── App.tsx                              # Composición raíz
└── main.tsx                             # Punto de entrada
```

---

## 6. Fases de implementación

### Fase 0 — Scaffolding
*Dependencias: ninguna.*

1. Crear proyecto Vite + React + TypeScript.
2. Instalar dependencias: `zustand`, `opensheetmusicdisplay`, `jszip`, `idb-keyval`, `smplr`, `tailwindcss`.
3. Configurar `tsconfig`, `vite.config`, `index.html` y Tailwind.
4. Crear el esqueleto de carpetas `src/`.
5. Crear `App.tsx` y `main.tsx` mínimos.
6. Definir tokens del tema *Studio Dark* (fondo, paneles, lienzo de partitura y semántica de feedback) y tipografía con `tabular-nums`.

**Verificación:** `npm run build` sin errores y `npm run dev` levanta la aplicación.

---

### Fase 1 — Dominio y constantes
*Dependencias: Fase 0.*

1. `core/constantes.ts` con constantes nombradas: notas naturales, colores por defecto de las 7 notas, código base de nota MIDI, código de mensaje *Note On*, velocidad mínima de *Note On*, códigos *active sensing* y *clock*, BPM por defecto, ventana de tolerancia por defecto (ms) y límites de tamaño de archivo y de compases/notas.
2. `core/tipos.ts`: `NotaMusical`, `EventoMusical`, `InstanteTemporal`, `Mano`, `MensajeMidi`, `ConfiguracionColores`, etc.
3. `core/notas/nota.ts`: funciones puras de conversión nombre de nota ↔ número MIDI, normalización de alteraciones y color por nota base.
4. Tests unitarios con Vitest.

**Verificación:** tests en verde y build correcto.

---

### Fase 2 — Parser MusicXML y Timeline
*Dependencias: Fase 1.*

1. `analizadorMusicxml.ts`: parseo con `DOMParser` para extraer partes, pentagramas, *divisions*, notas, alteraciones, octavas y duraciones.
2. `descompresorMxl.ts`: descompresión `.mxl` con JSZip.
3. `validadorPartitura.ts`: validar tamaño/complejidad y notificar errores de formato de forma clara.
4. `constructorTimeline.ts`: ordenar por *onset*, agrupar eventos simultáneos, detectar `esSincroniaBimanual` y asignar mano según pentagrama.
5. *Fixtures* de partituras sencillas para tests.

**Verificación:** tests de parseo/timeline y renderizado básico en OSMD.

---

### Fase 3 — Servicio MIDI
*Dependencias: Fase 1. Paralelizable con Fase 2.*

1. `servicioMidi.ts`: `requestMIDIAccess`, enumeración de dispositivos, suscripción a mensajes, filtrado de *Note On* con velocity > 0, descarte de *active sensing* y *clock*, y normalización a evento interno.

**Verificación:** conectar teclado real y comprobar que solo llegan los eventos filtrados.

---

### Fase 4 — Motor de evaluación y máquina de estados
*Dependencias: Fases 1, 2 y 3.*

1. `evaluadorMidi.ts`: comparar notas esperadas vs. pulsadas; exigir el acorde completo en modo espera.
2. `maquinaEstados.ts`: estados `Reposo`, `Espera`, `Continuo`, `Preview` y sus transiciones.
3. `controladorPractica.ts`: coordinar *Timeline*, evaluador y selección de manos para avanzar al siguiente evento.

**Verificación:** tests unitarios del evaluador y demo manual del modo espera.

---

### Fase 5 — Persistencia
*Dependencias: Fase 1. Paralelizable con Fase 4.*

1. `store/ajustes.ts`: Zustand con persistencia en `localStorage` (BPM, manos, tolerancia).
2. `store/partituras.ts`: `idb-keyval` para partituras importadas.

**Verificación:** recargar la página y comprobar que ajustes y partituras persisten.

---

### Fase 6 — UI: visor, teclado virtual y controles
*Dependencias: Fases 2, 4 y 5.*

1. `VisorPartitura`: wrapper OSMD + capa `<svg>` superpuesta para las líneas verticales de puntos de encuentro.
2. `TecladoVirtual`: piano SVG con `data-midi`, estados de tecla (esperada, pulsada, acierto, error) y marcado de la escala de la armadura (RF-06.2).
3. `Controles`: selección de manos, BPM, carga de archivo y botón "Iniciar / Conectar piano".
4. `EditorColores`: pospuesto (RF-04.3); los 7 colores usan los valores por defecto.
5. `App.tsx`: composición en tres zonas — barra superior compacta, partitura central (~55–65 % del alto) y teclado virtual anclado abajo (~25–30 % del alto).
6. Aplicar el tema *Studio Dark* y la semántica de color de feedback (verde/ámbar/rojo reservados a acierto/pendiente/error).
7. Controles táctiles de al menos 44–48 px, *steppers* `-`/`+` para BPM y compases, y *popovers* para metrónomo y tolerancia.
8. Indicador de estado MIDI siempre visible y discreto.
9. Biblioteca de partituras predefinidas en `assets/biblioteca/`.

**Verificación:** flujo manual completo de la Entrega 1.

---

### Fase 7 — Evolución: continuo, metrónomo, preview, bucle e impresión
*Dependencias: Fases 4 y 6.*

1. `transporteAudio.ts`: configuración del transporte temporal con Web Audio API (BPM, *lookahead* y programación de eventos).
2. `sintetizadorPiano.ts`: reproducción de piano con smplr (muestras SoundFont).
3. `metronomo.ts`: pulso sonoro y visual con subdivisiones mediante Web Audio API.
4. Modo continuo en `maquinaEstados` + ventana de tolerancia en ms.
5. Previsualización sonora de la partitura o fragmento.
6. Bucle de compases (inicio/fin).
7. *Wake Lock API* durante la sesión activa.
8. Impresión configurable: elección de compases por línea (RF-09.1).
9. Estilos `@media print` limpios conservando las notas coloreadas (RF-09.2).

**Verificación:** flujo continuo con teclado, metrónomo, subdivisiones y bucle.

---

## 7. Verificación global

- `npm run build` sin errores de TypeScript.
- `npm test` en verde (dominio, parseo, *Timeline*, evaluador).
- **Manual Entrega 1:** cargar MusicXML/MXL, colorear las 7 notas, avanzar en modo espera con teclado MIDI, ver aciertos/errores en el teclado virtual, dibujar líneas bimanuales y persistir ajustes.
- **Manual Entrega 2:** modo continuo con metrónomo y subdivisiones, previsualización sonora, bucle de compases, *Wake Lock* e impresión/PDF con compases por línea y notas coloreadas.

---

## 8. Decisiones, exclusiones y riesgos

- **Excluido:** soporte iOS/iPadOS (no requerido).
- **Post-MVP:** evaluación de *Note Off* y *Velocity*, métricas de sesión.
- **Descartado:** `Tone.js`. El piano se reproduce con **smplr** (muestras SoundFont); metrónomo y transporte usan Web Audio API nativa.
- **Colores por defecto (RF-04):** Do=marrón, Re=rojo, Mi=naranja, Fa=amarillo, Sol=verde, La=azul, Si=violeta; personalización (RF-04.3) pospuesta.
- **Riesgo 1 — Permisos de hardware:** solicitar MIDI, crear/reanudar el `AudioContext` y cargar el instrumento smplr en un único gesto del usuario ("Iniciar / Conectar piano").
- **Riesgo 2 — Variabilidad de MusicXML:** normalizar el parseo y manejar con elegancia elementos no soportados en partituras sencillas.
- **Riesgo 3 — Mensajes MIDI no deseados:** filtrar *active sensing* y *clock* antes de evaluar notas.

---

## 9. Estilo visual y experiencia de usuario (UX)

Basado en `doc/estilo.md`:

### 9.1 Estética — *Studio Dark* con superficies neutras
- Fondo oscuro de bajo deslumbramiento (no negro puro): gris pizarra profundo para el fondo general y gris algo más claro para paneles/controles.
- Partitura sobre lienzo claro de alto contraste (marfil suave o gris muy claro) con tinta oscura, para que notas, alteraciones y líneas verticales bimanuales destaquen.
- Con el mapa de 7 colores activo, suavizar ligeramente la saturación o añadir borde sutil a las notas para mantener legibilidad sobre el pentagrama.
- Semántica reservada: verde/ámbar/rojo exclusivamente para acierto, nota pendiente y error MIDI (nunca para los 7 colores ni las líneas de coordinación).

### 9.2 Distribución espacial (escritorio y tablet *landscape*)
- Barra superior compacta de una sola fila: selector de partitura (biblioteca/cargar `.xml`/`.mxl`), título y controles esenciales (Modo, Manos, BPM, Bucle de compases) y acciones rápidas (Previsualizar, Metrónomo, Ajustes).
- Zona central dominante: la partitura ocupa ~55–65 % del alto de pantalla, con la capa SVG de líneas bimanuales (trazo limpio ~2 px, ligera translucidez) sin tapar plicas ni notas.
- Zona inferior anclada: teclado virtual a todo lo ancho (~25–30 % del alto), con teclas esperadas marcadas con claridad y teclas pulsadas diferenciadas al instante (acierto/error).

### 9.3 Ergonomía táctil
- Botones de transporte y selectores de modo/mano de al menos 44–48 px de alto y con separación clara.
- BPM y rango de compases con *steppers* `-`/`+` táctiles (evitar *sliders* imprecisos).
- Editor del mapa de 7 colores y opciones de metrónomo/tolerancia en *popover* o modal ligero, sin sacar al usuario de la partitura.

### 9.4 Tipografía y jerarquía
- Sans-serif moderna (Inter, Plus Jakarta Sans o system-ui).
- `font-variant-numeric: tabular-nums` para BPM, compases y milisegundos.
- Indicador de estado MIDI siempre visible y discreto (ej. "MIDI conectado: …" o "Sin MIDI").
