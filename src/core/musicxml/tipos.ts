import type { NombrePaso } from '../tipos'

/**
 * Tipos específicos del parseo de MusicXML.
 *
 * Representan la salida intermedia entre el documento XML y la línea de tiempo
 * normalizada del dominio.
 */

/** Altura de una nota parseada (paso, alteración y octava). */
export interface AlturaParseada {
  /** Paso natural de la nota (C..B). */
  paso: NombrePaso
  /** Alteración en semitonos. */
  alteracion: number
  /** Octava de la nota. */
  octava: number
}

/** Elemento rítmico de un compás: una nota o un silencio. */
export interface ElementoCompas {
  /** Duración del elemento en divisiones. */
  duracion: number
  /** Voz a la que pertenece (1..n). */
  voz: number
  /** Pentagrama (1 = derecha, 2 = izquierda). */
  pentagrama: number
  /** Verdadero si el elemento es un acorde (comparte inicio con el anterior de su voz). */
  esAcorde: boolean
  /** Verdadero si el elemento es un silencio (no produce nota). */
  esSilencio: boolean
  /** Altura de la nota; ausente en los silencios. */
  altura?: AlturaParseada
}

/** Compás parseado con sus elementos rítmicos. */
export interface CompasParseado {
  /** Número de compás (1-based). */
  indice: number
  /** Elementos (notas y silencios) del compás. */
  elementos: ElementoCompas[]
}

/** Partitura parseada y normalizada, lista para construir el *Timeline*. */
export interface PartituraParseada {
  /** Título de la obra. */
  titulo: string
  /** Divisiones por negra (`<divisions>`). */
  pulsosPorNegra: number
  /** Tempo de la obra en negras por minuto (BPM). */
  bpm: number
  /** Pulsos por compás (numerador del compás, p. ej. 4 en 4/4). */
  pulsosPorCompas: number
  /** Armadura de clave inicial en sostenidos (positivo) o bemoles (negativo). */
  armaduraFifths: number
  /** Compases de la partitura en orden. */
  compases: CompasParseado[]
  /** Cantidad total de notas (sin contar silencios). */
  cantidadNotas: number
}
