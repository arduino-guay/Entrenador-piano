import { NUMERO_PENTAGRAMA_MANO_IZQUIERDA } from '../constantes'
import type { EventoMusical, Mano, NotaMusical } from '../tipos'
import type { CompasParseado, PartituraParseada } from './tipos'

/** Cursor inicial (onset cero) de una voz al comenzar un compás. */
const CURSOR_INICIAL_VOZ = 0

/** Agrupación temporal de notas que comparten onset global. */
interface AgrupacionPorOnset {
  notas: NotaMusical[]
  manos: Set<Mano>
  compas: number
  /** Onset del evento dentro de su compás, en divisiones. */
  onsetEnCompasDivisiones: number
  /** Duración total del compás, en divisiones. */
  duracionCompasDivisiones: number
}

/**
 * Construye la línea de tiempo normalizada a partir de una partitura parseada.
 *
 * Recorre los compases acumulando duraciones por voz para calcular el onset global
 * de cada nota en divisiones, agrupa las notas simultáneas y detecta si un evento es
 * bimanual (RF-03): contiene al menos una nota de la mano derecha y otra de la izquierda.
 *
 * @param partitura Partitura parseada.
 * @returns Eventos musicales ordenados por instante de inicio.
 */
export function construirTimeline(partitura: PartituraParseada): EventoMusical[] {
  const eventosPorOnset = new Map<number, AgrupacionPorOnset>()
  let inicioCompasEnDivisiones = 0

  for (const compas of partitura.compases) {
    const cursorPorVoz = new Map<number, number>()
    const ultimoOnsetPorVoz = new Map<number, number>()
    const duracionCompas = duracionTotalDelCompas(compas)

    for (const elemento of compas.elementos) {
      const cursorVoz = cursorPorVoz.get(elemento.voz) ?? CURSOR_INICIAL_VOZ
      // Un acorde comparte el onset de la nota anterior de su voz; el resto usa el cursor.
      const onsetEnCompas = elemento.esAcorde
        ? (ultimoOnsetPorVoz.get(elemento.voz) ?? CURSOR_INICIAL_VOZ)
        : cursorVoz
      const onsetGlobal = inicioCompasEnDivisiones + onsetEnCompas

      if (!elemento.esAcorde) {
        cursorPorVoz.set(elemento.voz, cursorVoz + elemento.duracion)
        ultimoOnsetPorVoz.set(elemento.voz, onsetEnCompas)
      }

      if (elemento.esSilencio || elemento.altura === undefined) {
        continue
      }

      const mano = manoDesdePentagrama(elemento.pentagrama)
      const nota: NotaMusical = {
        paso: elemento.altura.paso,
        alteracion: elemento.altura.alteracion,
        octava: elemento.altura.octava,
        mano,
      }

      const agrupacion = eventosPorOnset.get(onsetGlobal)
      if (agrupacion) {
        agrupacion.notas.push(nota)
        agrupacion.manos.add(mano)
      } else {
        eventosPorOnset.set(onsetGlobal, {
          notas: [nota],
          manos: new Set([mano]),
          compas: compas.indice,
          onsetEnCompasDivisiones: onsetEnCompas,
          duracionCompasDivisiones: duracionCompas,
        })
      }
    }

    inicioCompasEnDivisiones += duracionTotalDelCompas(compas)
  }

  const onsetsOrdenados = Array.from(eventosPorOnset.keys()).sort((a, b) => a - b)

  return onsetsOrdenados.map((onset) => {
    const agrupacion = eventosPorOnset.get(onset)
    if (!agrupacion) {
      throw new Error(`No existe agrupación para el onset ${onset}.`)
    }

    return {
      instante: {
        pulsos: Math.floor(onset / partitura.pulsosPorNegra),
        divisiones: onset % partitura.pulsosPorNegra,
      },
      notas: agrupacion.notas,
      manos: Array.from(agrupacion.manos),
      esSincroniaBimanual: agrupacion.manos.has('derecha') && agrupacion.manos.has('izquierda'),
      compas: agrupacion.compas,
      onsetEnPulsos: onset / partitura.pulsosPorNegra,
      onsetEnCompasDivisiones: agrupacion.onsetEnCompasDivisiones,
      duracionCompasDivisiones: agrupacion.duracionCompasDivisiones,
    }
  })
}

/**
 * Calcula la duración total de un compás como el máximo cursor alcanzado por sus voces.
 */
function duracionTotalDelCompas(compas: CompasParseado): number {
  const cursorPorVoz = new Map<number, number>()

  for (const elemento of compas.elementos) {
    if (!elemento.esAcorde) {
      cursorPorVoz.set(elemento.voz, (cursorPorVoz.get(elemento.voz) ?? CURSOR_INICIAL_VOZ) + elemento.duracion)
    }
  }

  const duraciones = Array.from(cursorPorVoz.values())
  return duraciones.length > 0 ? Math.max(...duraciones) : CURSOR_INICIAL_VOZ
}

/**
 * Asigna una mano a partir del número de pentagrama.
 */
function manoDesdePentagrama(pentagrama: number): Mano {
  return pentagrama === NUMERO_PENTAGRAMA_MANO_IZQUIERDA ? 'izquierda' : 'derecha'
}
