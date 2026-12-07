# Documento de Especificación de Requerimientos de Software (SRS)

**Proyecto:** Entrenador Web de Piano (Lectura a Primera Vista y Coordinación Bimanual)

**Estado:** Borrador Final v1.1

**Arquitectura:** Aplicación web estática 100 % *client-side* (sin *backend*)

---

## 1. Propósito, Alcance y Perfil de Usuario

### 1.1 Propósito del Producto

Proporcionar una aplicación web interactiva para practicar piano centrada en dos objetivos principales:

1. **Coordinación entre ambas manos** (mano derecha / clave de sol y mano izquierda / clave de fa).
2. **Fluidez en la lectura de partituras** mediante el avance guiado de la partitura, retroalimentación en tiempo real desde un teclado MIDI y ayudas visuales específicas.

### 1.2 Público Objetivo y Modo de Uso

* Estudiantes de piano (niveles iniciales/básicos e intermedios en lectura y coordinación) que practican con partituras sencillas.
* **Uso local y anónimo:** No requiere registro, cuentas de usuario ni servidor central. Toda la información del usuario se gestiona localmente en el navegador.

### 1.3 Alcance del MVP vs. Evolución Futura

* **Incluido en el alcance inicial (MVP):** Lectura de MusicXML (biblioteca básica + carga propia), avance en **modo espera** y **modo continuo a tempo**, previsualización sonora, validación MIDI por **Note On** (acordes completos en modo espera y ventana de tolerancia temporal en modo continuo), **líneas verticales de color para puntos de encuentro bimanuales**, **mapa de colores personalizable de 7 colores por nota natural (sin distinción de alteraciones ni octava)**, **teclado virtual** con comparación de notas esperadas vs. pulsadas, **práctica por manos**, **bucle de compases**, **metrónomo visual/sonoro con subdivisiones**, y funcionamiento en **escritorio y tablet Android** como web estática.
* **Evolución posterior (Post-MVP):** Evaluación de duración de notas (**Note Off**) y dinámica/velocidad (**Velocity**), métricas/estadísticas detalladas de sesión, etc.

---

## 2. Requerimientos Funcionales

### RF-01: Gestión y Carga de Partituras (MusicXML)

* **RF-01.1 Biblioteca integrada:** El sistema debe incluir una colección predefinida de ejercicios y partituras sencillas en formato **MusicXML** orientadas a lectura y coordinación bimanual.
* **RF-01.2 Importación de partituras:** El usuario debe poder cargar sus propios archivos **MusicXML** (`.musicxml`, `.xml` y, deseablemente, `.mxl`) desde su dispositivo.
* **RF-01.3 Límites de complejidad/tamaño:** El sistema debe validar y acotar el tamaño/complejidad de las partituras admitidas (enfocadas en partituras de piano de dos pentagramas / prácticas sencillas) e informar de forma clara si un archivo excede los límites soportados o presenta errores de formato.

### RF-02: Renderizado y Desplazamiento de la Partitura

* **RF-02.1 Gran pentagrama:** La partitura debe renderizarse mostrando ambos pentagramas (mano derecha y mano izquierda) con un cursor o indicador de posición activa.
* **RF-02.2 Velocidad programable (BPM):** El usuario debe poder configurar la velocidad en pulsaciones por minuto (BPM).
* **RF-02.3 Modo espera:** El cursor avanza hasta el siguiente evento musical y **se detiene** esperando a que el usuario pulse todas las notas requeridas en ese instante (incluyendo todas las notas si se trata de un acorde o simultaneidad dentro de la mano activa). Las notas de un mismo instante deben pulsarse de forma simultánea (ver RF-05.5); al cumplirse, avanza al siguiente evento.
* **RF-02.4 Modo continuo a tempo:** La partitura avanza de forma continua al ritmo definido por los BPM configurados, evaluando las notas a medida que alcanzan el punto de ejecución.
* **RF-02.5 Previsualización sonora:** El usuario debe poder reproducir la partitura o fragmento seleccionado a la velocidad (BPM) configurada para escuchar cómo suena antes o durante la práctica.

### RF-03: Puntos de Encuentro Bimanuales

* **RF-03.1 Detección de simultaneidad:**  Identificar los instantes temporales de la partitura en los que ambas manos (clave de sol y clave de fa) ejecutan al menos una nota (no silencio) de forma simultánea.

* **RF-03.2 Ventana fija de N cursores reciclables:** En lugar de dibujar marcas estáticas en toda la partitura, utilizar un número fijo de N cursores auxiliares (configurable, por defecto 3) que señalen únicamente los próximos N puntos de encuentro bimanuales por delante de la posición actual. Al completarse o superarse un encuentro, su cursor se recicla avanzando hasta el siguiente encuentro pendiente más allá de la ventana activa (o se oculta con hide() si no quedan más encuentros en el tramo/partitura).

* **RF-03.3 Jerarquía visual de proximidad:** El encuentro más inmediato (el 1.º de la cola) debe mostrarse visualmente más marcado (mayor opacidad alpha o contraste) que los encuentros posteriores de la ventana (2.º, 3.º, etc.), facilitando la anticipación visual sin saturar la lectura.

### RF-04: Mapa de Colores Personalizable (7 Colores por Nota Base)

* **RF-04.1 Agrupación por nota base:** El mapa de colores consta exactamente de **7 colores**, correspondientes a las **7 notas naturales** (**Do, Re, Mi, Fa, Sol, La, Si**).
* **RF-04.2 Sin afectación de alteraciones ni octava:** Las alteraciones (sostenidos, bemoles o becuadros —por ejemplo, *Re* y *Re#* o *Re♭*—) **no cambian el color** asignado a la nota base, aplicándose el mismo color independientemente de la octava.
* **RF-04.3 Personalización:** El usuario debe poder configurar y guardar los 7 colores asignados a cada nota base, así como activar o desactivar el coloreado.

### RF-05: Entrada MIDI y Evaluación en Tiempo Real

* **RF-05.1 Captura MIDI:** El sistema debe detectar teclados/controladores MIDI conectados y escuchar sus mensajes en tiempo real.
* **RF-05.2 Evaluación MVP (Note On):** En el MVP se evalúa la corrección de la altura/nota pulsada mediante eventos **Note On**.
* *En modo espera:* Se exige pulsar **todas las notas** correspondientes al evento actual, **de forma simultánea** (ver RF-05.5), para avanzar.
* *En modo continuo:* Se evalúa cada nota esperada dentro de una **ventana de tolerancia temporal (en ms)** configurable o predefinida en torno al instante teórico de la nota.


* **RF-05.3 Retroalimentación visual:** La interfaz debe mostrar feedback claro de acierto, error o nota pendiente en la partitura y/o en el teclado virtual.
* **RF-05.4 Evolución futura (evaluación de duración):** La evaluación de la duración de las notas mediante **Note Off** queda registrada para versiones posteriores. No obstante, el mensaje **Note Off** (o *Note On* con velocidad 0) **sí se captura** en el MVP para reflejar el estado real de las teclas del teclado virtual (ver RF-06.3).
* **RF-05.5 Simultaneidad de acordes y de ambas manos:** En el modo espera, las notas que corresponden a un mismo instante (acorde o ambas manos) deben estar **pulsadas a la vez** dentro de un **margen temporal de simultaneidad** (en ms, configurable con valor por defecto). Hasta que no se cumpla esta condición, el cursor no avanza.

### RF-06: Teclado Virtual en Pantalla

* **RF-06.1 Visualización comparativa:** Mostrar un teclado de piano en pantalla que distinga visualmente:
* Las **teclas esperadas** en el momento actual de la partitura.
* Las **teclas pulsadas** por el usuario en el teclado MIDI (indicando si coinciden con lo esperado o son erróneas), reflejando en tiempo real su estado físico (ver RF-06.3).
* **RF-06.2 Escala de la armadura:** El teclado virtual debe mostrar en un color distintivo las teclas pertenecientes a la escala indicada por la armadura de clave de la partitura activa (pudiendo activarse o desactivarse si el usuario lo desea, y actualizándose si la armadura cambia a lo largo de la obra).
* **RF-06.3 Estado de teclas en tiempo real:** El teclado virtual debe **encender** una tecla al recibir su *Note On* (velocidad > 0) y **apagarla** al recibir su *Note Off* (o *Note On* con velocidad 0), de modo que siempre refleje las teclas físicamente pulsadas y no queden teclas "pegadas".


### RF-07: Controles de Estudio (Manos y Bucle)

* **RF-07.1 Selección de manos:** Permitir practicar con **ambas manos**, **solo mano derecha** o **solo mano izquierda**. (En modo espera, al practicar una sola mano, solo se exigirán las notas de la mano seleccionada, manteniendo la referencia visual necesaria).
* **RF-07.2 Bucle de compases:** Permitir definir un rango de compases (del compás *inicio* al compás *fin*) para repetirlo en bucle durante la práctica.

### RF-08: Metrónomo Visual y Sonoro

* **RF-08.1 Uso en modo continuo:** Proveer un metrónomo para el modo continuo a tempo con **indicador visual** y **señal sonora**.
* **RF-08.2 Subdivisiones:** Permitir configurar **divisiones/subdivisiones** del pulso (por ejemplo: negra/pulso simple, corcheas, tresillos, semicorcheas).

### RF-09: Impresión Configurable de la Partitura 
* **RF-09.1 Compases por línea:** Permitir al usuario elegir el número de compases por línea (sistema/pentagrama) al preparar o imprimir la partitura.

* **RF-09.2 Conservación de notas coloreadas:** La salida de impresión (vía impresión del navegador / guardar como PDF) debe reflejar las notas coloreadas según el mapa de 7 colores configurado por el usuario, aplicando estilos de impresión (@media print) limpios sin controles de interfaz innecesarios.

### RF-10: Presentación Limpia de la Partitura

* **RF-10.1 Ocultar letra:** La letra cantada bajo las notas puede ocultarse; por defecto no se muestra (basta con la información rítmica y melódica).
* **RF-10.2 Ocultar anotaciones de expresión:** Deben poder ocultarse las dinámicas (`mf`, `mp`, ...), las indicaciones de carácter (`dolce`, `rit.`, ...), los pedales, los cifrados de acorde y las marcas de metrónomo, muy abundantes en exportaciones de MuseScore y que dificultan la lectura. Por defecto se ocultan.
* **RF-10.3 Título y créditos:** El título, el compositor y los créditos de página pueden ocultarse para ganar espacio vertical de pentagrama.
* **RF-10.4 Sin efecto en la evaluación:** La limpieza es solo visual: el tempo, la línea de tiempo y el motor de evaluación se calculan siempre sobre el MusicXML original.
* **RF-10.5 Persistencia:** Las tres preferencias anteriores se guardan en `LocalStorage` y se ofrecen como conmutadores táctiles en la barra superior.

### RF-11: Transporte a una Tonalidad Más Sencilla

* **RF-11.1 Control de transporte:** Un *spin* (botones −/+, campo numérico y rango de ±6 semitonos) permite subir o bajar la partitura semitono a semitono antes o durante la práctica.
* **RF-11.2 Simplificación de la armadura:** Un botón «Simplificar» transporta automáticamente la partitura a la armadura con menos alteraciones (Do mayor / La menor), desempatando por el menor desplazamiento.
* **RF-11.3 Reescritura completa:** El transporte afecta a la armadura, las alturas (paso, alteración y octava) y los cifrados de acorde; por tanto, el visor, el teclado virtual, la previsualización sonora y el motor de evaluación trabajan siempre sobre la partitura transportada.
* **RF-11.4 Accidentes recalculados:** Las alteraciones explícitas del archivo original se recalculan según la nueva tonalidad. Las notas fuera de la escala conservan su sonido con la grafía más sencilla: sostenidos en tonalidades sostenidas o neutras y bemoles en tonalidades bemoles.
* **RF-11.5 Estado por partitura:** El transporte se reinicia al cargar una partitura nueva; no se guarda como preferencia global porque el desplazamiento óptimo depende de la tonalidad de cada obra.

---

## 3. Requerimientos No Funcionales y Técnicos

### RNF-01: Arquitectura Estática 100 % Client-Side

* La aplicación debe construirse como una aplicación web estática (HTML, CSS, JavaScript/TypeScript), sin requerir servidor de aplicación, *backend* ni base de datos remota.
* Debe poder desplegarse en cualquier hosting estático (GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.) bajo **HTTPS** (o `localhost` en desarrollo), requisito indispensable para habilitar la **Web MIDI API**.

### RNF-02: APIs Nativas del Navegador

* **Web MIDI API:** Para la conexión y lectura de eventos de teclados MIDI físicos.
* **Web Audio API:** Para la síntesis/reproducción de sonido de piano (previsualización y/o retroalimentación auditiva) y el sonido del metrónomo con buena precisión temporal.

### RNF-03: Persistencia Local

* Las preferencias del usuario (mapa de 7 colores por nota base, ajustes de metrónomo, ventana de tolerancia, última configuración) y las partituras MusicXML importadas deben persistir localmente en el navegador (p. ej., `LocalStorage` e `IndexedDB`).

### RNF-04: Compatibilidad de Plataformas y Navegadores

* **Escritorio:** Navegadores de escritorio modernos con soporte para Web MIDI API y Web Audio API (p. ej., Google Chrome, Microsoft Edge, Opera).
* **Tablet:** Soporte para **tablets Android** mediante navegadores compatibles con Web MIDI API y Web Audio API (p. ej., Chrome para Android), ya sea mediante conexión USB-OTG o Bluetooth MIDI.
* **Exclusión explícita:** No se requiere soporte para iOS / iPadOS.

### RNF-05: Diseño Responsive y Usabilidad Táctil

* La interfaz debe adaptarse adecuadamente a pantallas de tablet (priorizando orientación apaisada / *landscape*), manteniendo visibles y legibles el gran pentagrama, el teclado virtual, el metrónomo y los controles principales.
* Los controles interactivos deben contar con tamaños y espaciados cómodos para interacción táctil en tablet.

### RNF-06: Rendimiento y Latencia

* La respuesta visual y sonora ante eventos MIDI y pulsos de metrónomo debe ser fluida y de baja latencia perceptible, evitando bloqueos del hilo principal durante el renderizado o el parseo de partituras sencillas.

---

## 4. Supuestos, Restricciones y Riesgos Clave

1. **Permisos de hardware en Android/Escritorio:** El navegador solicitará permiso al usuario para acceder a dispositivos MIDI y, en el caso de Web Audio, requerirá una interacción previa del usuario (clic/toque) para desbloquear el contexto de audio.
2. **Calidad/estándar de archivos MusicXML:** Los archivos MusicXML generados por distintos editores (MuseScore, Sibelius, Finale, etc.) pueden variar en estructura; se recomienda normalizar el parseo y manejar con elegancia elementos no soportados en partituras sencillas.
3. **Variabilidad de dispositivos MIDI:** Distintos teclados o interfaces MIDI pueden enviar mensajes en distintos canales o incluir mensajes de *active sensing / clock* que deben filtrarse limpiamente para no interferir con los eventos de notas.

---
