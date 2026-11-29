import { numeroMidiDesdeNota } from '../notas/nota'
import type { EventoMusical, Mano, NotaMusical } from '../tipos'

/** Estado de evaluación de un evento musical en modo espera. */
export interface EstadoEvento {
  /** Notas que deben pulsarse simultáneamente para completar el evento. */
  notasRequeridas: NotaMusical[]
}

/**
 * Devuelve las notas requeridas de un evento según la selección de manos (RF-07.1).
 *
 * @param evento Evento musical actual.
 * @param seleccionManos Manos que se practican.
 * @returns Notas que deben pulsarse para ese evento.
 */
export function obtenerNotasRequeridas(evento: EventoMusical, seleccionManos: Mano): NotaMusical[] {
  if (seleccionManos === 'ambas') {
    return [...evento.notas]
  }

  return evento.notas.filter((nota) => nota.mano === seleccionManos)
}

/**
 * Crea el estado inicial de evaluación de un evento.
 */
export function crearEstadoEvento(evento: EventoMusical, seleccionManos: Mano): EstadoEvento {
  return { notasRequeridas: obtenerNotasRequeridas(evento, seleccionManos) }
}

/**
 * Indica si un número MIDI corresponde a una de las notas requeridas del evento.
 */
export function esNotaRequerida(estado: EstadoEvento, numeroNota: number): boolean {
  return estado.notasRequeridas.some((nota) => numeroMidiDesdeNota(nota) === numeroNota)
}

/**
 * Indica si el evento está completo: todas sus notas requeridas están pulsadas
 * a la vez (RF-05.5).
 */
export function estaCompleto(estado: EstadoEvento, teclasPulsadas: ReadonlySet<number>): boolean {
  return estado.notasRequeridas.every((nota) => teclasPulsadas.has(numeroMidiDesdeNota(nota)))
}
