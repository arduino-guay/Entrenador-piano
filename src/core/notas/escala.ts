import { CANTIDAD_SEMITONOS_OCTAVA } from '../constantes'

/** Semitonos de cada grado de la escala mayor respecto a su tónica. */
const INTERVALOS_ESCALA_MAYOR = [0, 2, 4, 5, 7, 9, 11]

/** Semitonos que asciende cada quinta de la armadura (un sostenido). */
const SEMITONOS_POR_QUINTA = 7

/**
 * Calcula las clases de altura (0-11, siendo 0 = Do) de la escala mayor
 * correspondiente a una armadura de clave (RF-06.2).
 *
 * @param fifths Número de sostenidos (positivo) o bemoles (negativo) de la armadura.
 * @returns Clases de altura de las 7 notas de la escala mayor.
 */
export function clasesDeEscalaMayor(fifths: number): number[] {
  const tonica =
    ((fifths * SEMITONOS_POR_QUINTA) % CANTIDAD_SEMITONOS_OCTAVA + CANTIDAD_SEMITONOS_OCTAVA) %
    CANTIDAD_SEMITONOS_OCTAVA

  return INTERVALOS_ESCALA_MAYOR.map((intervalo) => (tonica + intervalo) % CANTIDAD_SEMITONOS_OCTAVA)
}
