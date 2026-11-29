/**
 * Tipos e interfaces del dominio musical.
 *
 * Estas estructuras representan el modelo interno normalizado de la aplicación,
 * independiente del formato MusicXML y de la capa de presentación.
 */

/** Paso de nota natural según el estándar MusicXML (C, D, E, F, G, A, B). */
export type NombrePaso = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'

/** Mano participante en la práctica. */
export type Mano = 'derecha' | 'izquierda' | 'ambas'

/** Modo de avance de la práctica. */
export type ModoPractica = 'reposo' | 'espera' | 'continuo' | 'preview'

/** Nota musical con su alteración y octava (sin número MIDI calculado). */
export interface NotaMusical {
  /** Paso natural de la nota (C..B). */
  paso: NombrePaso
  /** Alteración en semitonos (-2, -1, 0, 1, 2); 0 representa nota natural. */
  alteracion: number
  /** Octava en notación científica (C4 = Do central). */
  octava: number
  /** Mano asociada cuando la nota pertenece a un evento (derecha o izquierda). */
  mano?: Mano
}

/** Posición temporal normalizada de un evento en la línea de tiempo. */
export interface InstanteTemporal {
  /** Pulsos (beats) transcurridos desde el inicio de la partitura. */
  pulsos: number
  /** Subdivisión residual dentro del pulso actual. */
  divisiones: number
}

/** Evento musical: conjunto de notas que suenan en el mismo instante. */
export interface EventoMusical {
  /** Instante de inicio del evento. */
  instante: InstanteTemporal
  /** Notas que deben pulsarse simultáneamente. */
  notas: NotaMusical[]
  /** Manos que participan en el evento. */
  manos: Mano[]
  /** Verdadero si derecha e izquierda coinciden en el mismo instante (RF-03). */
  esSincroniaBimanual: boolean
  /** Compás de la partitura donde se inicia el evento. */
  compas: number
  /** Onset global del evento en pulsos (beats), para programar la reproducción. */
  onsetEnPulsos?: number
  /** Onset del evento dentro de su compás, en divisiones. */
  onsetEnCompasDivisiones?: number
  /** Duración total del compás del evento, en divisiones. */
  duracionCompasDivisiones?: number
}

/** Mensaje MIDI normalizado tras el filtrado de mensajes no deseados. */
export interface MensajeMidi {
  /** Número de nota MIDI (0-127). */
  numeroNota: number
  /** Velocidad del golpe (1-127). */
  velocidad: number
  /** Canal MIDI (0-15). */
  canal: number
  /** Verdadero si es una pulsación (Note On con velocidad > 0); falso si es una liberación. */
  esPulsacion: boolean
}

/** Mapa de 7 colores por nota base, sin distinguir alteración ni octava (RF-04). */
export type ConfiguracionColores = Record<NombrePaso, string>

/** Subdivisiones del metrónomo por pulso (RF-08.2): 1 negra, 2 corcheas, 3 tresillos, 4 semicorcheas. */
export type SubdivisionMetronomo = 1 | 2 | 3 | 4

/** Detalle de un pulso del metrónomo, usado por el indicador visual. */
export interface PulsoMetronomo {
  /** Índice del pulso principal dentro del compás (0-based). */
  pulsoEnCompas: number
  /** Verdadero si corresponde a una subdivisión intermedia (no al pulso principal). */
  esSubdivisionIntermedia: boolean
  /** Verdadero si es el primer pulso del compás (acento). */
  esAcento: boolean
}
