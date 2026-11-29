import { describe, expect, it } from 'vitest'
import { describirPulso, segundosPorSubdivision } from './metronomo'

describe('segundosPorSubdivision', () => {
  it('calcula el intervalo para el pulso simple (negra)', () => {
    expect(segundosPorSubdivision(60, 1)).toBe(1)
    expect(segundosPorSubdivision(120, 1)).toBe(0.5)
  })

  it('divide el pulso según la subdivisión configurada', () => {
    expect(segundosPorSubdivision(120, 2)).toBe(0.25)
    expect(segundosPorSubdivision(120, 4)).toBe(0.125)
    expect(segundosPorSubdivision(60, 3)).toBeCloseTo(1 / 3)
  })
})

describe('describirPulso', () => {
  it('marca el acento al inicio de cada compás', () => {
    expect(describirPulso(0, 1, 4)).toEqual({
      pulsoEnCompas: 0,
      esSubdivisionIntermedia: false,
      esAcento: true,
    })
    expect(describirPulso(4, 1, 4).esAcento).toBe(true)
    expect(describirPulso(8, 1, 4).esAcento).toBe(true)
  })

  it('sitúa cada pulso principal dentro del compás', () => {
    expect(describirPulso(2, 1, 4).pulsoEnCompas).toBe(2)
    expect(describirPulso(2, 1, 4).esAcento).toBe(false)
    expect(describirPulso(2, 1, 4).esSubdivisionIntermedia).toBe(false)
  })

  it('marca las subdivisiones intermedias con corcheas', () => {
    const pulso = describirPulso(1, 2, 4)
    expect(pulso.esSubdivisionIntermedia).toBe(true)
    expect(pulso.pulsoEnCompas).toBe(0)
    expect(pulso.esAcento).toBe(false)
  })

  it('recorre los pulsos y subdivisiones con tresillos', () => {
    expect(describirPulso(3, 3, 4).pulsoEnCompas).toBe(1)
    expect(describirPulso(3, 3, 4).esSubdivisionIntermedia).toBe(false)
    expect(describirPulso(4, 3, 4).esSubdivisionIntermedia).toBe(true)
  })
})
