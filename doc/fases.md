# Fases del proyecto — Entrenador Web de Piano

**Última actualización:** 2026-12-07

Formato TODO: `- [x]` realizada · `- [ ]` pendiente.

---

## Resumen

- **Entrega 1 (Núcleo):** completada.
- **Entrega 2 (Evolución):** mayormente pendiente.

---

## Fases realizadas

### Fase 0 — Scaffolding
- [x] Proyecto Vite + React + TypeScript.
- [x] Tailwind CSS v4 + tokens del tema *Studio Dark*.
- [x] Dependencias base (`zustand`, `opensheetmusicdisplay`, `jszip`, `idb-keyval`, `smplr`).
- [x] Estructura de carpetas `src/`.
- [x] Punto de entrada (`principal.tsx`) y componente raíz `Aplicacion`.
- [x] README con explicación del producto, requisitos, arranque y estructura del repositorio.
- [x] Despliegue estático en GitHub Pages con build de Vite en GitHub Actions.

### Fase 1 — Dominio y constantes
- [x] `core/constantes.ts` (notas naturales, colores por defecto, MIDI, BPM, tolerancia, límites).
- [x] `core/tipos.ts` (`NotaMusical`, `EventoMusical`, `MensajeMidi`, etc.).
- [x] `core/notas/nota.ts` (nota ↔ número MIDI, color por nota base).
- [x] Tests unitarios con Vitest.

### Fase 2 — Parser MusicXML y Timeline
- [x] `analizadorMusicxml.ts` (título, divisions, armadura, tempo, compases, notas).
- [x] `descompresorMxl.ts` (`.mxl` con JSZip).
- [x] `validadorPartitura.ts` (tamaño y complejidad).
- [x] `constructorTimeline.ts` (onsets, acordes, bimanualidad, manos).
- [x] Fixture `partitura-simple.xml` y tests.

### Fase 3 — Servicio MIDI
- [x] `servicioMidi.ts` (`requestMIDIAccess`, suscripción, filtrado).
- [x] Captura de *Note On* y *Note Off* (`esPulsacion`).
- [x] Filtrado de *active sensing* y *clock*.

### Fase 4 — Motor de evaluación y máquina de estados
- [x] `evaluadorMidi.ts` (notas requeridas y completitud).
- [x] `maquinaEstados.ts` (`reposo` / `espera` / `continuo` / `preview`).
- [x] `controladorPractica.ts` (avance, selección de manos, notas erróneas).
- [x] Simultaneidad de acordes con margen temporal (RF-05.5).

### Fase 5 — Persistencia
- [x] `store/ajustes.ts` (Zustand + localStorage: BPM, manos, tolerancia, margen).
- [x] `store/partituras.ts` (idb-keyval para partituras importadas).
- [x] Tests (jsdom y `fake-indexeddb`).

### Fase 6 — UI
- [x] `VisorPartitura` (OSMD + coloreado de las 7 notas por nota base).
- [x] Cursores reciclables de encuentro bimanual (RF-03.2 / RF-03.3).
- [x] `TecladoVirtual` (esperadas por mano, aciertos, errores, escala, estado de teclas).
- [x] `Controles` (carga, manos, BPM, conectar, practicar, previsualizar, detener).
- [x] Teclado virtual plegable para ampliar la zona de partitura en tablets.
- [x] Hook `usePractica` (integración completa).
- [x] `Aplicacion` con layout en tres zonas.

### Audio y previsualización
- [x] `SintetizadorPiano` con smplr (muestras SoundFont).
- [x] `ReproductorPartitura` (previsualización a BPM).
- [x] Cursor principal avanza con la música durante la previsualización.
- [x] Teclas virtuales se iluminan durante la previsualización.
- [x] Iconos play/stop y botones deshabilitados según contexto.

### Extras de dominio
- [x] Colores por defecto de las 7 notas (RF-04).
- [x] Escala de la armadura en el teclado (RF-06.2) + `escala.ts`.
- [x] Transporte de tonalidad (RF-11): *spin* de ±6 semitonos, botón «Simplificar» y
      transporte del dibujo con la API de OpenSheetMusicDisplay (`TransposeCalculator` +
      `Sheet.Transpose`). El motor transpone la línea de tiempo con
      `notas/transposicion.ts`, así el visor, el teclado virtual y el evaluador
      trabajan sobre la partitura transportada.
- [x] Sincronización del BPM con el tempo de la partitura.
- [x] Estado de teclas en tiempo real con *Note Off* (RF-06.3).
- [x] Presentación limpia de la partitura (RF-10): `limpiadorPartitura.ts` elimina del XML de
      renderizado letra, dinámicas/matices (`mf`, `mp`, `dolce`), cifrados y créditos; OSMD oculta
      título, letra y nombres de parte. Conmutadores «Letra / Matices / Título» en la barra
      superior, persistidos en `LocalStorage`.

---

## Pendientes

### Entrega 2 — Evolución
- [ ] Modo continuo a tempo (RF-02.4) + ventana de tolerancia temporal.
- [ ] Bucle de compases (RF-07.2).
- [x] Metrónomo visual y sonoro con subdivisiones (RF-08).
- [ ] *Wake Lock API* durante la sesión activa.
- [ ] Impresión configurable (RF-09.1: compases por línea; RF-09.2: `@media print` con notas coloreadas).

### Entrega 1 — pendiente
- [ ] Biblioteca integrada de partituras predefinidas (RF-01.1) — `assets/biblioteca/` vacío.

### Post-MVP
- [ ] Personalización de los 7 colores (RF-04.3).
- [ ] Evaluación de duración mediante *Note Off* (RF-05.4).
- [ ] Evaluación de dinámica/velocidad (*Velocity*).
- [ ] Métricas y estadísticas de sesión.

### Optimizaciones / deuda técnica
- [ ] *Code-splitting* (el bundle ronda 1,8 MB por OSMD + smplr).
- [ ] Modo 100 % offline de smplr (muestras locales o `CacheStorage`).
- [ ] Pruebas manuales en tablet Android y pulido de UX.
