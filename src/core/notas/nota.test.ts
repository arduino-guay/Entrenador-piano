import { describe, expect, it } from 'vitest'
import {
  colorDeNotaBase,
  nombreEspanolDelPaso,
  notaDesdeNumeroMidi,
  numeroMidiDesdeNota,
  pasoDesdeNumeroMidi,
} from './nota'
import type { ConfiguracionColores } from '../tipos'

/** Colores de prueba: un valor distinto por cada paso natural. */
const COLORES_DE_PRUEBA: ConfiguracionColores = {
  C: '#111111',
  D: '#222222',
  E: '#333333',
  F: '#444444',
  G: '#555555',
  A: '#666666',
  B: '#777777',
}

describe('numeroMidiDesdeNota', () => {
  it('calcula el Do central (C4) como MIDI 60', () => {
    expect(numeroMidiDesdeNota({ paso: 'C', alteracion: 0, octava: 4 })).toBe(60)
  })

  it('calcula La4 (A4) como MIDI 69', () => {
    expect(numeroMidiDesdeNota({ paso: 'A', alteracion: 0, octava: 4 })).toBe(69)
  })

  it('suma la alteración a la altura (Re4# = 63)', () => {
    expect(numeroMidiDesdeNota({ paso: 'D', alteracion: 1, octava: 4 })).toBe(63)
  })
})

describe('notaDesdeNumeroMidi', () => {
  it('descompone 60 en C4 natural', () => {
    expect(notaDesdeNumeroMidi(60)).toEqual({ paso: 'C', alteracion: 0, octava: 4 })
  })

  it('descompone 61 en C4 sostenido', () => {
    expect(notaDesdeNumeroMidi(61)).toEqual({ paso: 'C', alteracion: 1, octava: 4 })
  })
})

describe('pasoDesdeNumeroMidi', () => {
  it('ignora la octava y devuelve el paso natural base', () => {
    expect(pasoDesdeNumeroMidi(60)).toBe('C')
    expect(pasoDesdeNumeroMidi(72)).toBe('C')
  })
})

describe('nombreEspanolDelPaso', () => {
  it('traduce los pasos al español', () => {
    expect(nombreEspanolDelPaso('C')).toBe('Do')
    expect(nombreEspanolDelPaso('G')).toBe('Sol')
  })
})

describe('colorDeNotaBase', () => {
  it('devuelve el color según la nota base ignorando alteración y octava', () => {
    expect(colorDeNotaBase({ paso: 'D', alteracion: 1, octava: 3 }, COLORES_DE_PRUEBA)).toBe('#222222')
    expect(colorDeNotaBase({ paso: 'D', alteracion: -1, octava: 5 }, COLORES_DE_PRUEBA)).toBe('#222222')
  })
})
