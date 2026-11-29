import {
  LIMITE_MAXIMO_COMPASES,
  LIMITE_MAXIMO_NOTAS,
  TAMANO_MAXIMO_ARCHIVO_BYTES,
} from '../constantes'
import type { PartituraParseada } from './tipos'

/** Resultado de una validación con los errores encontrados. */
export interface ResultadoValidacion {
  /** Verdadero si la entrada cumple todas las restricciones. */
  esValida: boolean
  /** Mensajes descriptivos de los errores detectados. */
  errores: string[]
}

/**
 * Valida el tamaño en bytes de un archivo MusicXML (RF-01.3).
 *
 * @param tamanioEnBytes Tamaño del archivo en bytes.
 * @returns Resultado de la validación.
 */
export function validarTamanioArchivo(tamanioEnBytes: number): ResultadoValidacion {
  if (tamanioEnBytes > TAMANO_MAXIMO_ARCHIVO_BYTES) {
    return {
      esValida: false,
      errores: [`El archivo supera el tamaño máximo permitido de ${TAMANO_MAXIMO_ARCHIVO_BYTES} bytes.`],
    }
  }

  return { esValida: true, errores: [] }
}

/**
 * Valida la complejidad de una partitura (número de compases y de notas).
 *
 * @param partitura Partitura parseada.
 * @returns Resultado de la validación.
 */
export function validarComplejidadPartitura(partitura: PartituraParseada): ResultadoValidacion {
  const errores: string[] = []

  if (partitura.compases.length > LIMITE_MAXIMO_COMPASES) {
    errores.push(`La partitura supera el máximo de ${LIMITE_MAXIMO_COMPASES} compases.`)
  }

  if (partitura.cantidadNotas > LIMITE_MAXIMO_NOTAS) {
    errores.push(`La partitura supera el máximo de ${LIMITE_MAXIMO_NOTAS} notas.`)
  }

  return { esValida: errores.length === 0, errores }
}
