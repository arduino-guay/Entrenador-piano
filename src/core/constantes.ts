import type { NombrePaso, SubdivisionMetronomo } from './tipos'

/**
 * Constantes globales del dominio.
 *
 * Ningún valor numérico con significado se escribe "suelto" en la lógica de la
 * aplicación: todos viven aquí con un nombre descriptivo en español.
 */

/* ----------------------------- Notas naturales (RF-04) ----------------------------- */

/** Pasos naturales ordenados de Do a Si. */
export const NOTAS_NATURALES: readonly NombrePaso[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B']

/** Cantidad de notas naturales del sistema temperado occidental. */
export const CANTIDAD_NOTAS_NATURALES = NOTAS_NATURALES.length

/** Nombre en español de cada paso natural. */
export const NOMBRES_ESPANOLES_POR_PASO: Record<NombrePaso, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
}

/** Semitonos desde Do para cada paso natural (Do = 0, Re = 2, ..., Si = 11). */
export const SEMITONOS_DESDE_DO_POR_PASO: Record<NombrePaso, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
}

/* --------------------- Armaduras y transposición (RF-11) ---------------------- */

/** Orden en que aparecen los sostenidos en la armadura (Fa, Do, Sol, Re, La, Mi, Si). */
export const ORDEN_SOSTENIDOS: readonly NombrePaso[] = ['F', 'C', 'G', 'D', 'A', 'E', 'B']

/** Orden en que aparecen los bemoles en la armadura (Si, Mi, La, Re, Sol, Do, Fa). */
export const ORDEN_BEMOLES: readonly NombrePaso[] = ['B', 'E', 'A', 'D', 'G', 'C', 'F']

/** Semitonos que asciende cada quinta: un sostenido desplaza la tónica 7 semitonos. */
export const SEMITONOS_POR_QUINTA = 7

/** Quintas necesarias para volver a la misma clase de altura (ciclo enharmónico). */
export const ARMADURAS_POR_CICLO_ENHARMONICO = 12

/** Máximo desplazamiento en semitonos que permite el control de transporte (± media octava). */
export const LIMITE_SEMITONOS_TRANSPORTE = 6

/** Transposición con la que arranca cada partitura: sin cambio de tono. */
export const TRANSPOSICION_INICIAL = 0

/** Nombres de las tónicas mayores para las armaduras simples (de -6 a +6 alteraciones). */
export const NOMBRES_TONICA_MAYOR: Record<number, string> = {
  [-6]: 'Sol♭ mayor',
  [-5]: 'Re♭ mayor',
  [-4]: 'La♭ mayor',
  [-3]: 'Mi♭ mayor',
  [-2]: 'Si♭ mayor',
  [-1]: 'Fa mayor',
  0: 'Do mayor',
  1: 'Sol mayor',
  2: 'Re mayor',
  3: 'La mayor',
  4: 'Mi mayor',
  5: 'Si mayor',
  6: 'Fa♯ mayor',
}

/* --------------------------- Colores por defecto (RF-04) ----------------------------- */

/**
 * Colores por defecto de las 7 notas naturales.
 * La personalización (RF-04.3) queda pospuesta; estos valores se usan como base.
 */
export const COLORES_POR_DEFECTO: Record<NombrePaso, string> = {
  C: '#8B4513', // Do: marrón
  D: '#EF4444', // Re: rojo
  E: '#F97316', // Mi: naranja
  F: '#EAB308', // Fa: amarillo
  G: '#22C55E', // Sol: verde
  A: '#3B82F6', // La: azul
  B: '#8B5CF6', // Si: violeta
}

/** Color de los silencios en el modo de coloreado automático de la partitura. */
export const COLOR_SILENCIO = '#6B7280'

/* ------------------------------ Teclado virtual (RF-06) ------------------------------ */

/** Número MIDI de la tecla más grave mostrada en el teclado virtual. */
export const TECLA_VIRTUAL_INFERIOR = 36

/** Número MIDI de la tecla más aguda mostrada en el teclado virtual. */
export const TECLA_VIRTUAL_SUPERIOR = 96

/* ----------------------------------- MIDI (RF-05) ----------------------------------- */

/** Código de estado del mensaje MIDI *Note On*. */
export const CODIGO_MENSAJE_NOTE_ON = 0x90

/** Código de estado del mensaje MIDI *Note Off*. */
export const CODIGO_MENSAJE_NOTE_OFF = 0x80

/** Velocidad mínima de un *Note On* para considerarlo pulsación (velocity > 0). */
export const VELOCIDAD_MINIMA_NOTE_ON = 1

/** Código del mensaje *Active Sensing*, que debe descartarse. */
export const CODIGO_ACTIVE_SENSING = 0xfe

/** Código del mensaje de reloj MIDI (*clock*), que debe descartarse. */
export const CODIGO_CLOCK = 0xf8

/** Máscara para aislar el tipo de mensaje (nibble alto del byte de estado). */
export const MASCARA_TIPO_MENSAJE_MIDI = 0xf0

/** Máscara para aislar el canal (nibble bajo del byte de estado). */
export const MASCARA_CANAL_MIDI = 0x0f

/** Índice del byte de estado en un mensaje MIDI. */
export const INDICE_BYTE_ESTADO = 0

/** Índice del byte de nota (pitch) en un mensaje MIDI de nota. */
export const INDICE_BYTE_NOTA = 1

/** Índice del byte de velocidad en un mensaje MIDI de nota. */
export const INDICE_BYTE_VELOCIDAD = 2

/** Longitud mínima de un mensaje MIDI de nota (estado + nota + velocidad). */
export const LONGITUD_MENSAJE_NOTA = 3

/** Número MIDI del Do central (C4). */
export const NUMERO_MIDI_DO_CENTRAL = 60

/** Cantidad de semitonos por octava. */
export const CANTIDAD_SEMITONOS_OCTAVA = 12

/** Desplazamiento de octava de la convención MIDI: C4 se corresponde con MIDI 60. */
export const DESPLAZAMIENTO_OCTAVA_MIDI = 1

/* ---------------------------------- Práctica (RF-02) --------------------------------- */

/** BPM por defecto de la práctica. */
export const BPM_DEFECTO = 60

/** Segundos por minuto, para convertir BPM a pulsos por segundo. */
export const SEGUNDOS_POR_MINUTO = 60

/** Tempo por defecto de MusicXML (negras por minuto) cuando la partitura no lo especifica. */
export const BPM_POR_DEFECTO_MUSICXML = 120

/** Ventana de tolerancia temporal por defecto en milisegundos (modo continuo). */
export const VENTANA_TOLERANCIA_DEFECTO_MS = 300

/** Margen temporal por defecto (ms) para considerar simultáneas las notas de un acorde (RF-05.5). */
export const MARGEN_SIMULTANEIDAD_DEFECTO_MS = 100

/* ---------------------------- Límites de importación (RF-01.3) ----------------------- */

/** Tamaño máximo de archivo MusicXML admitido, en megabytes. */
export const TAMANO_MAXIMO_ARCHIVO_MB = 5

/** Bytes por megabyte (base binaria). */
export const BYTES_POR_MEGABYTE = 1048576

/** Tamaño máximo de archivo MusicXML admitido, en bytes. */
export const TAMANO_MAXIMO_ARCHIVO_BYTES = TAMANO_MAXIMO_ARCHIVO_MB * BYTES_POR_MEGABYTE

/** Número máximo de compases admitidos por partitura (partituras sencillas). */
export const LIMITE_MAXIMO_COMPASES = 200

/** Número máximo de notas admitidas por partitura. */
export const LIMITE_MAXIMO_NOTAS = 2000

/* --------------------------- Pentagramas y manos (RF-03) ----------------------------- */

/** Número de pentagrama de la mano derecha (clave de sol). */
export const NUMERO_PENTAGRAMA_MANO_DERECHA = 1

/** Número de pentagrama de la mano izquierda (clave de fa). */
export const NUMERO_PENTAGRAMA_MANO_IZQUIERDA = 2

/* ------------------------------- Parseo MusicXML ---------------------------------- */

/** Voz por defecto cuando una nota no especifica `<voice>`. */
export const VOZ_POR_DEFECTO = 1

/** Pentagrama por defecto cuando una nota no especifica `<staff>`. */
export const PENTAGRAMA_POR_DEFECTO = 1

/** Alteración por defecto cuando una nota omite `<alter>` (nota natural). */
export const ALTERACION_POR_DEFECTO = 0

/** Alteración de un sostenido, en semitonos. */
export const ALTERACION_SOSTENIDO = 1

/** Alteración de un bemol, en semitonos. */
export const ALTERACION_BEMOL = -1

/** Base numérica usada al convertir texto a entero. */
export const BASE_NUMERICA = 10

/* ------------------------------- Metrónomo (RF-08) ------------------------------- */

/** Subdivisión por defecto del metrónomo: negra (pulso simple). */
export const SUBDIVISION_METRONOMO_DEFECTO: SubdivisionMetronomo = 1

/** Pulsos por compás por defecto (4/4) cuando no se conoce el compás. */
export const PULSOS_POR_COMPAS_DEFECTO = 4

/** Pulsos por compás por defecto de MusicXML cuando falta `<time>`. */
export const PULSOS_POR_COMPAS_POR_DEFECTO_MUSICXML = 4

/** Intervalo del programador *lookahead* del metrónomo, en milisegundos. */
export const INTERVALO_SCHEDULER_METRONOMO_MS = 25

/** Anticipación con la que el metrónomo programa los clicks, en segundos. */
export const ANTICIPACION_SCHEDULER_SEGUNDOS = 0.1

/** Frecuencia (Hz) del click acentuado (primer pulso del compás). */
export const FRECUENCIA_CLICK_ACENTO_HZ = 1760

/** Frecuencia (Hz) del click débil del metrónomo. */
export const FRECUENCIA_CLICK_DEBIL_HZ = 880

/** Ganancia pico del click acentuado del metrónomo. */
export const GANANCIA_CLICK_ACENTO = 0.9

/** Ganancia pico del click débil del metrónomo. */
export const GANANCIA_CLICK_DEBIL = 0.55

/** Ganancia final del fundido de salida del click (evita el "pop" al cortar). */
export const GANANCIA_MINIMA_CLICK = 0.001

/** Duración del click del metrónomo en segundos. */
export const DURACION_CLICK_SEGUNDOS = 0.05

/* ---------------------- Presentación de la partitura (RF-10) ---------------------- */

/**
 * Por defecto la letra no se muestra: la partitura se lee mejor sin texto cantado.
 */
export const MOSTRAR_LETRA_POR_DEFECTO = false

/**
 * Por defecto se ocultan las anotaciones de expresión (dinámicas, matices, pedales,
 * marcas de metrónomo), que en muchas exportaciones de MuseScore saturan la lectura.
 */
export const MOSTRAR_ANOTACIONES_POR_DEFECTO = false

/** Por defecto se ocultan el título y los créditos de página para ganar espacio vertical. */
export const MOSTRAR_TITULO_POR_DEFECTO = false
