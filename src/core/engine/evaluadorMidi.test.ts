import { describe, expect, it } from 'vitest'
import { crearEstadoEvento, esNotaRequerida, estaCompleto, obtenerNotasRequeridas } from './evaluadorMidi'
import type { EventoMusical } from '../tipos'

/** Evento bimanual: Do4 (MIDI 60) a la derecha y Do3 (MIDI 48) a la izquierda. */
const EVENTO_BIMANUAL: EventoMusical = {
  instante: { pulsos: 0, divisiones: 0 },
  notas: [
    { paso: 'C', alteracion: 0, octava: 4, mano: 'derecha' },
    { paso: 'C', alteracion: 0, octava: 3, mano: 'izquierda' },
  ],
  manos: ['derecha', 'izquierda'],
  esSincroniaBimanual: true,
  compas: 1,
}

describe('obtenerNotasRequeridas', () => {
  it('devuelve todas las notas para ambas manos', () => {
    expect(obtenerNotasRequeridas(EVENTO_BIMANUAL, 'ambas')).toHaveLength(2)
  })

  it('filtra solo la mano derecha', () => {
    const requeridas = obtenerNotasRequeridas(EVENTO_BIMANUAL, 'derecha')

    expect(requeridas).toHaveLength(1)
    expect(requeridas[0].mano).toBe('derecha')
  })
})

describe('crearEstadoEvento y estaCompleto', () => {
  it('crea el estado con todas las notas requeridas', () => {
    expect(crearEstadoEvento(EVENTO_BIMANUAL, 'ambas').notasRequeridas).toHaveLength(2)
  })

  it('reconoce una nota requerida', () => {
    const estado = crearEstadoEvento(EVENTO_BIMANUAL, 'ambas')

    expect(esNotaRequerida(estado, 60)).toBe(true)
    expect(esNotaRequerida(estado, 61)).toBe(false)
  })

  it('no está completo con una sola nota pulsada', () => {
    const estado = crearEstadoEvento(EVENTO_BIMANUAL, 'ambas')

    expect(estaCompleto(estado, new Set([60]))).toBe(false)
  })

  it('está completo con todas las notas pulsadas a la vez', () => {
    const estado = crearEstadoEvento(EVENTO_BIMANUAL, 'ambas')

    expect(estaCompleto(estado, new Set([60, 48]))).toBe(true)
  })
})
