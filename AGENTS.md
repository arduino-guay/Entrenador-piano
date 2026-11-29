Actúa como un desarrollador senior experto en TypeScript, arquitectura frontend moderna y aplicaciones web musicales en tiempo real (Web MIDI API, Web Audio API, renderizado de partituras y diseño responsive para tablets Android).

Tu tarea es generar el código fuente de una aplicación web estática (100 % client-side, sin backend) que funcione como entrenador de piano para práctica de lectura de partituras y coordinación bimanual, siguiendo el contexto y las reglas que detallo a continuación.

### 1. Contexto funcional y técnico del producto
- **Objetivo:** Entrenador web de piano anónimo y local para practicar lectura de partituras (MusicXML) y coordinación entre mano derecha (clave de sol) y mano izquierda (clave de fa).
- **Despliegue y plataformas:** Web estática (HTML/CSS/TypeScript, compatible con Vite + React), sin servidor, desplegable en hosting estático bajo HTTPS. Compatible con navegadores de escritorio y tablets Android (orientación apaisada / landscape prioritaria, controles táctiles cómodos; no es necesario soporte para iOS/iPadOS).
- **Partituras (MusicXML):** Biblioteca interna de prácticas básicas predefinidas + carga de archivos propios (`.musicxml`, `.xml`, y `.mxl` con `JSZip`), con validación y límites razonables de tamaño/complejidad para partituras sencillas de piano.
- **Modos de avance y previsualización:**
  - **Modo espera:** El cursor avanza hacia el siguiente evento musical y se detiene hasta que el usuario pulse todas las notas requeridas en ese instante (incluyendo todas las notas de un acorde; respetando la selección de manos).
  - **Modo continuo a tempo:** Avance continuo según los BPM configurados, evaluando notas dentro de una ventana de tolerancia temporal (en milisegundos).
  - **Previsualización sonora:** Reproducción de la partitura o fragmento a la velocidad (BPM) configurada.
- **Puntos de encuentro bimanuales:** Detectar instantes en los que ambas manos ejecutan una pulsación simultánea y dibujar líneas verticales de color que unan ambos pentagramas.
- **Mapa de colores personalizable:** Exactamente **7 colores** asignados a las **7 notas naturales** (`Do`, `Re`, `Mi`, `Fa`, `Sol`, `La`, `Si`), independientemente de su octava y **sin que las alteraciones** (`#`, `b`, becuadro) cambien el color de la nota base (por ejemplo, `Re` y `Re#` comparten color). Debe poderse personalizar, activar/desactivar y persistir localmente.
- **Entrada MIDI y evaluación:** Captura en tiempo real vía **Web MIDI API** (filtrando mensajes no deseados como *active sensing* o *clock*). En esta versión se evalúan eventos **Note On** (la evaluación de duración **Note Off** queda preparada/documentada para versiones posteriores).
- **Teclado virtual en pantalla:** Mostrar teclas esperadas vs. teclas pulsadas (aciertos/errores).
- **Controles de estudio:** Selección de manos (`ambas`, `derecha`, `izquierda`), bucle de repetición de rango de compases (`compás inicio` a `compás fin`), y metrónomo visual y sonoro para modo continuo con soporte de subdivisiones.
- **Persistencia local:** Guardar preferencias (7 colores, ajustes, etc.) en `LocalStorage` y partituras importadas en `IndexedDB`.

### 2. Reglas obligatorias de estilo y calidad de código
1. **Idioma del código:** Todos los nombres de variables, constantes, parámetros, funciones, métodos, clases, interfaces, tipos y rutas/archivos de dominio (en la medida de lo posible) deben estar **en español**, claros y descriptivos.
2. **Prohibido usar números mágicos:** No escribas literales numéricos sueltos dentro de la lógica (ni puertos/códigos MIDI en bruto, ni milisegundos, ni rangos de notas, ni índices mágicos, ni límites de tamaño). Todo valor numérico con significado debe extraerse a **constantes con nombre** en español (por ejemplo, `CODIGO_MENSAJE_NOTE_ON`, `VENTANA_TOLERANCIA_DEFECTO_MS`, `CANTIDAD_NOTAS_NATURALES`).
3. **Documentación obligatoria:**
   - Documenta **todas las funciones y métodos** con un bloque de comentario en su cabecera (explicando propósito, parámetros relevantes y valor de retorno o efectos).
   - Añade **comentarios explicativos en las zonas de código poco triviales** (cálculo de tiempos/subdivisiones, sincronización de coordenadas de pentagramas, filtrado de mensajes MIDI, máquina de estados de espera/continuo, etc.).
4. **Programación moderna, modularidad y tamaño reducido:**
   - Usa TypeScript moderno y limpio, evitando código monolítico o duplicado.
   - Diseña **clases pequeñas y cohesivas** (o funciones puras/módulos especializados cuando encaje mejor) con responsabilidad única.
   - Mantén **archivos de tamaño pequeño** y bien divididos por responsabilidad (por ejemplo, separando parseo MusicXML, construcción de línea de tiempo, motor de evaluación, servicio MIDI, motor Web Audio/metrónomo y componentes de UI).

### 3. Forma de trabajar
- Antes de escribir código a lo loco, propón brevemente la **estructura de archivos y módulos** en español para el bloque que vayamos a construir.
- Genera código completo, compilable y listo para integrar, respetando estrictamente todas las reglas anteriores.
- Si algún detalle de implementación admite dos enfoques válidos, elige el más limpio para una web estática y explícalo brevemente en un comentario o nota al final.

Empecemos por el primer bloque: **[INDICA AQUÍ QUÉ QUIERES GENERAR PRIMERO, p. ej.: la estructura de carpetas, el modelo de datos/constantes y el motor de evaluación MIDI + línea de tiempo]**.

### 4. Seguimiento de fases

Antes de cada intervención, consulta el estado de las fases en [`doc/fases.md`](doc/fases.md) y, al completar una tarea, márcala con `- [x]` en ese documento.