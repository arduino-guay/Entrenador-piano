import type { ConfiguracionColores, NombrePaso, NotaMusical } from '../tipos'
import {
  CANTIDAD_SEMITONOS_OCTAVA,
  DESPLAZAMIENTO_OCTAVA_MIDI,
  NOMBRES_ESPANOLES_POR_PASO,
  NOTAS_NATURALES,
  SEMITONOS_DESDE_DO_POR_PASO,
} from '../constantes'

/**
 * Devuelve los semitonos desde Do (C = 0) del paso natural indicado.
 *
 * @param paso Paso natural (C..B).
 * @returns Semitonos desde Do correspondientes al paso.
 */
export function semitonosDesdeDo(paso: NombrePaso): number {
  return SEMITONOS_DESDE_DO_POR_PASO[paso]
}

/**
 * Calcula el número MIDI de una nota a partir de su paso, alteración y octava.
 *
 * Fórmula: (octava + desplazamiento) * semitonosPorOctava + semitonosDesdeDo + alteración.
 *
 * @param nota Nota musical con paso, alteración y octava.
 * @returns Número MIDI (0-127).
 */
export function numeroMidiDesdeNota(nota: NotaMusical): number {
  const semitonosBase = SEMITONOS_DESDE_DO_POR_PASO[nota.paso]
  return (nota.octava + DESPLAZAMIENTO_OCTAVA_MIDI) * CANTIDAD_SEMITONOS_OCTAVA + semitonosBase + nota.alteracion
}

/**
 * Devuelve la clase de altura (0-11, siendo 0 = Do) de un número MIDI,
 * ignorando la octava.
 *
 * @param numeroMidi Número de nota MIDI.
 * @returns Clase de altura entre 0 y 11.
 */
export function claseDeAltura(numeroMidi: number): number {
  return (
    ((numeroMidi % CANTIDAD_SEMITONOS_OCTAVA) + CANTIDAD_SEMITONOS_OCTAVA) %
    CANTIDAD_SEMITONOS_OCTAVA
  )
}

/**
 * Comprueba si un texto corresponde a un paso natural válido (C..B).
 *
 * @param valor Texto que se quiere validar.
 * @returns Verdadero si es un paso natural.
 */
export function esNombrePaso(valor: string): valor is NombrePaso {
  return (NOTAS_NATURALES as readonly string[]).includes(valor)
}

/**
 * Devuelve el paso natural correspondiente a un número MIDI (clase de altura).
 * Ignora la octava y la alteración: 60 (C4) y 72 (C5) devuelven ambos 'C'.
 *
 * @param numeroMidi Número de nota MIDI (0-127).
 * @returns Paso natural de la nota.
 */
export function pasoDesdeNumeroMidi(numeroMidi: number): NombrePaso {
  const clase = claseDeAltura(numeroMidi)
  const paso = NOTAS_NATURALES.find((p) => SEMITONOS_DESDE_DO_POR_PASO[p] === clase)

  if (paso === undefined) {
    throw new Error(`Número MIDI fuera de rango o sin paso natural: ${numeroMidi}`)
  }

  return paso
}

/**
 * Descompone un número MIDI en nota musical (paso, alteración y octava).
 *
 * En clases de altura ambiguas (p. ej. 61 = Do#/Reb) se prefiere el sostenido,
 * es decir, el paso natural más cercano con alteración positiva.
 *
 * @param numeroMidi Número de nota MIDI (0-127).
 * @returns Nota musical equivalente.
 */
export function notaDesdeNumeroMidi(numeroMidi: number): NotaMusical {
  const octava = Math.floor(numeroMidi / CANTIDAD_SEMITONOS_OCTAVA) - DESPLAZAMIENTO_OCTAVA_MIDI
  const clase = claseDeAltura(numeroMidi)

  let pasoElegido: NombrePaso = 'C'
  let mejorDistancia = Number.POSITIVE_INFINITY

  // Elige el paso natural más cercano a la clase de altura; en empate gana el primero del orden.
  for (const paso of NOTAS_NATURALES) {
    const alteracion = clase - SEMITONOS_DESDE_DO_POR_PASO[paso]
    const distancia = Math.abs(alteracion)
    if (distancia < mejorDistancia) {
      mejorDistancia = distancia
      pasoElegido = paso
    }
  }

  return {
    paso: pasoElegido,
    alteracion: clase - SEMITONOS_DESDE_DO_POR_PASO[pasoElegido],
    octava,
  }
}

/**
 * Devuelve el nombre en español de un paso natural (por ejemplo, 'C' → 'Do').
 *
 * @param paso Paso natural (C..B).
 * @returns Nombre en español del paso.
 */
export function nombreEspanolDelPaso(paso: NombrePaso): string {
  return NOMBRES_ESPANOLES_POR_PASO[paso]
}

/**
 * Devuelve el color asignado a la nota base, ignorando alteración y octava (RF-04).
 * Por ejemplo, Re y Re# comparten color.
 *
 * @param nota Nota musical de la que se toma únicamente el paso.
 * @param configuracion Mapa de 7 colores por paso natural.
 * @returns Color (cadena CSS) asignado a la nota base.
 */
export function colorDeNotaBase(nota: NotaMusical, configuracion: ConfiguracionColores): string {
  return configuracion[nota.paso]
}
