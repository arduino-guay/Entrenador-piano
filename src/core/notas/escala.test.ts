import { describe, expect, it } from 'vitest'
import { clasesDeEscalaMayor } from './escala'

describe('clasesDeEscalaMayor', () => {
  it('devuelve Do mayor para armadura sin alteraciones', () => {
    expect(clasesDeEscalaMayor(0).sort((a, b) => a - b)).toEqual([0, 2, 4, 5, 7, 9, 11])
  })

  it('devuelve Sol mayor para un sostenido', () => {
    expect(clasesDeEscalaMayor(1).sort((a, b) => a - b)).toEqual([0, 2, 4, 6, 7, 9, 11])
  })

  it('devuelve Fa mayor para un bemol', () => {
    expect(clasesDeEscalaMayor(-1).sort((a, b) => a - b)).toEqual([0, 2, 4, 5, 7, 9, 10])
  })
})
