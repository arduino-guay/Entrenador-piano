### 1. Estética y Tema: *Studio Dark* con Superficies Neutras

* **Fondo oscuro de bajo deslumbramiento (no negro puro `#000000`):** Usa grises pizarra profundos (ej. `#0F1115` para el fondo general y `#171A21` para paneles/controles). Reduce la fatiga visual en sesiones largas y evita el efecto *halación* en pantallas de tablet.
* **Papel claro o de alto contraste para la partitura:** Un lienzo tipo marfil suave / gris muy claro (`#F8F7F2` o `#EEF1F4`) con tinta oscura (`#14171F`) hace que las notas, alteraciones y **líneas verticales de encuentro bimanual** destaquen con nitidez. Si el usuario activa el **mapa de 7 colores**, conviene suavizar ligeramente la saturación de los colores o darles un borde sutil para que sigan siendo legibles sobre el pentagrama.
* **Semántica reservada para feedback:** Reserva verde/ámbar/rojo exclusivamente para aciertos, notas pendientes y errores MIDI, de modo que no compitan con los 7 colores de las notas ni con las líneas de coordinación.

---

### 2. Distribución Espacial Pensada para Escritorio y Tablet Android (*Landscape*)

En una tablet Android en horizontal, el espacio vertical es preciado. Evita menús laterales anchos o barras múltiples que aplasten el pentagrama:

1. **Barra superior compacta (1 sola fila):**
* Selector de partitura (biblioteca / cargar `.xml` / `.mxl`) y título.
* Controles esenciales de práctica: **Modo** (*Espera* / *Continuo*), **Manos** (*Ambas* / *Der* / *Izq*), **BPM** + **Bucle de compases** (`C. inicio` – `C. fin`).
* Botones de acción rápida: **Previsualizar**, **Metrónomo** (con desplegable limpio para subdivisiones) y **Ajustes** (mapa de 7 colores, tolerancia en ms, estado MIDI).


2. **Zona central dominante — La Partitura:**
* Debe ocupar el **~55–65 % del alto de pantalla**.
* Con la **capa SVG de líneas verticales bimanuales** sincronizada encima, asegúrate de que las líneas tengan un trazo limpio (ej. `2px`, con ligera translucidez o remate superior/inferior) para que guíen la vista entre clave de sol y clave de fa sin tapar las plicas ni las notas.


3. **Zona inferior anclada — El Teclado Virtual:**
* Ocupando el ancho inferior (~25–30 % del alto), con teclas blancas y negras de proporciones reales, **teclas esperadas** marcadas con claridad (por ejemplo, anillo o etiqueta luminosa) y **teclas pulsadas** diferenciadas al instante (acierto vs. error).



---

### 3. Ergonomía Táctil para Tablet Android

* **Controles grandes y espaciados:** Los botones de transporte (*Play/Pausa*, *Reiniciar*, *Preview*) y los selectores de modo/mano deben tener al menos `44–48 px` de alto y separación clara para evitar toques accidentales.
* **Controles numéricos fáciles de ajustar:** Para BPM y rango de compases, combina botones `-` / `+` táctiles con entrada directa o *stepper* rápido (en lugar de *sliders* finos que en pantalla táctil resultan imprecisos).
* **Paneles plegables / *popovers*:** El editor del **mapa de 7 colores** (Do, Re, Mi, Fa, Sol, La, Si) y las opciones de metrónomo/tolerancia deben abrirse en un *popover* o modal ligero sobre la marcha, sin sacar al usuario de la partitura.

---

### 4. Tipografía y Jerarquía Visual

* **Interfaz:** Sans-serif geométrica o humanista moderna (ej. *Inter*, *Plus Jakarta Sans* o *system-ui*), limpia y legible.
* **Datos numéricos (BPM, compases, milisegundos de tolerancia):** Usa **`tabular-nums`** (`font-variant-numeric: tabular-nums`) para que los números no "bailen" horizontalmente al cambiar de BPM o avanzar compases.
* **Estado MIDI siempre visible pero discreto:** Un pequeño indicador de estado (ej. *MIDI conectado: Yamaha...* o *Sin MIDI / Teclado táctil*) evita que el usuario pierda tiempo adivinando por qué no responde el teclado.

