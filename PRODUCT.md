# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Estudiantes de piano de nivel inicial/básico e intermedio que quieren mejorar la lectura a primera vista y la coordinación entre ambas manos. Practican de forma autónoma, local y anónima (sin registro ni cuentas), con un teclado/controlador MIDI conectado, en navegador de escritorio o tablet Android en orientación apaisada.

## Product Purpose

Entrenador de piano interactivo para practicar la lectura de partituras (MusicXML) y la coordinación bimanual (clave de sol y clave de fa), con avance guiado de la partitura y retroalimentación en tiempo real desde un teclado MIDI. El éxito se mide en que el alumno lea con más fluidez y coordine ambas manos con precisión.

## Positioning

Es 100 % *client-side* y anónima: sin servidor, sin cuentas, sin backend; toda la información vive en el navegador del usuario. Su mecanismo distintivo son las ayudas pedagógicas para la lectura bimanual: mapa de 7 colores por nota natural (independiente de alteraciones y octava) y detección visual de los puntos de encuentro simultáneos entre ambas manos.

## Operating Context

Sesiones de práctica individuales con un teclado MIDI físico conectado por USB‑OTG o Bluetooth MIDI. Se usa en navegador de escritorio o tablet Android apaisada; requiere HTTPS (o `localhost`) para habilitar Web MIDI. El audio y el acceso MIDI se desbloquean con un gesto del usuario (clic/toque). Los controles deben ser táctiles y amplios para tablet.

## Capabilities and Constraints

**Capacidades confirmadas (MVP):**
- Carga de MusicXML propio (`.musicxml`, `.xml`, `.mxl`) con validación de tamaño/complejidad.
- Modo espera (avanza al completar el evento), modo continuo a tempo y previsualización sonora a BPM configurable.
- Evaluación MIDI por *Note On*; *Note Off* se captura solo para reflejar el estado real de las teclas (la evaluación de duración queda post-MVP).
- Mapa de exactamente 7 colores asignados a las 7 notas naturales (Do–Si), sin distinción de alteraciones ni octava.
- Líneas/cursores de encuentro bimanual (ventana fija de cursores reciclables con jerarquía de proximidad).
- Teclado virtual comparando notas esperadas vs. pulsadas, con escala de la armadura opcional.
- Selección de manos (ambas / derecha / izquierda), bucle de compases y metrónomo visual/sonoro con subdivisiones.
- Persistencia local: preferencias en `localStorage`, partituras importadas en IndexedDB.

**Restricciones técnicas:**
- Web estática sin backend, desplegable en hosting estático bajo HTTPS.
- Solo Web MIDI + Web Audio (nativos). Sin soporte para iOS/iPadOS.
- Partituras de piano sencillas de dos pentagramas (límites de tamaño y compases).
- Código íntegramente en español, sin números mágicos, documentado y modular.

**Hechos no decididos aún:** ninguno bloqueante; la biblioteca integrada (RF‑01.1) no tiene material real todavía.

## Brand Commitments

- Nombre de trabajo: **Entrenador de Piano** (paquete `entrenador-piano`).
- Voz e idioma del producto: español.
- Sin logotipo, activos de marca ni identidad visual definidos todavía (a confirmar antes de cualquier trabajo de marca).

## Evidence on Hand

- Sin partituras/ejercicios MusicXML reales para la biblioteca integrada (RF‑01.1): **no inventar contenido**; la biblioteca permanecerá vacía hasta que el usuario aporte material real.
- Existe un fixture de pruebas `partitura-simple.xml` (solo para tests).
- Documentación de producto: `doc/requerimientos.md` (SRS), `doc/arquitectura.md`, `doc/estilo.md`, `doc/fases.md`.

## Product Principles

1. **Local y anónimo por diseño:** privacidad total; nunca pedir cuentas ni depender de un servidor.
2. **La partitura es el centro:** la interfaz sirve a la lectura y la coordinación bimanual, no a reproducir música pasivamente.
3. **Feedback claro e inmediato:** acierto, error y pendiente siempre visibles, sin añadir ruido ni sancionar la musicalidad.
4. **Precisión técnica:** tiempos y entrada fiables (Web Audio con *lookahead*, Web MIDI filtrado) como base no negociable.
5. **Honestidad de contenido:** no fabricar partituras, testimonios ni métricas; solo material real verificado.

## Accessibility & Inclusion

- Controles táctiles amplios (≥44–48 px) y espaciados para tablet.
- Prioridad a la orientación apaisada en tablet Android.
- Legibilidad de la partitura (lienzo claro, tinta oscura) y números tabulares para datos que cambian (BPM, compases, ms).
