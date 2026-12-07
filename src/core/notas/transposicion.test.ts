// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import type { NotaMusical } from '../tipos'
import { analizarMusicxml } from '../musicxml/analizadorMusicxml'
import { construirTimeline } from '../musicxml/constructorTimeline'
import partituraSimple from '../musicxml/fixtures/partitura-simple.xml?raw'
import { numeroMidiDesdeNota } from './nota'
import { transponerEventos, transponerNota } from './transposicion'

describe('transponerNota', () => {
  it('devuelve la misma nota cuando no hay desplazamiento', () => {
    const nota: NotaMusical = { paso: 'C', alteracion: 0, octava: 4 }

    expect(transponerNota(nota, 0, 0)).toBe(nota)
  })

  it('sube dos semitonos y escribe las notas dentro de la armadura resultante', () => {
    expect(transponerNota({ paso: 'C', alteracion: 0, octava: 4 }, 2, 0)).toEqual({
      paso: 'D',
      alteracion: 0,
      octava: 4,
      mano: undefined,
    })

    expect(transponerNota({ paso: 'E', alteracion: 0, octava: 4 }, 2, 0)).toEqual({
      paso: 'F',
      alteracion: 1,
      octava: 4,
    })
  })

  it('baja un semitono y elige el enharmónico de la armadura resultante', () => {
    expect(transponerNota({ paso: 'C', alteracion: 0, octava: 4 }, -1, 0)).toEqual({
      paso: 'B',
      alteracion: 0,
      octava: 3,
    })
  })

  it('conserva la mano de la nota al transportarla', () => {
    expect(transponerNota({ paso: 'C', alteracion: 0, octava: 4, mano: 'derecha' }, 2, 0)).toEqual({
      paso: 'D',
      alteracion: 0,
      octava: 4,
      mano: 'derecha',
    })
  })
})

describe('transponerEventos', () => {
  it('transporta todas las notas de la línea de tiempo', () => {
    const partitura = analizarMusicxml(partituraSimple)
    const eventos = construirTimeline(partitura)
    const transportados = transponerEventos(eventos, 2, partitura.armaduraFifths)

    expect(transportados.flatMap((evento) => evento.notas.map(numeroMidiDesdeNota))).toEqual([
      62, 50, 64, 66, 69, 57,
    ])
  })

  it('no crea una copia cuando no hay desplazamiento', () => {
    const partitura = analizarMusicxml(partituraSimple)
    const eventos = construirTimeline(partitura)

    expect(transponerEventos(eventos, 0, partitura.armaduraFifths)).toBe(eventos)
  })
})
