import { describe, expect, it } from 'vitest'
import {
  alteracionesPorPaso,
  describirArmadura,
  escribirAlturaEnArmadura,
  limitarTransposicion,
  normalizarArmadura,
  transposicionMasSimple,
  transportarArmadura,
} from './armadura'

describe('normalizarArmadura', () => {
  it('conserva las armaduras simples', () => {
    expect(normalizarArmadura(0)).toBe(0)
    expect(normalizarArmadura(4)).toBe(4)
    expect(normalizarArmadura(-3)).toBe(-3)
  })

  it('convierte las armaduras con más alteraciones en su enharmónico sencillo', () => {
    expect(normalizarArmadura(7)).toBe(-5)
    expect(normalizarArmadura(-7)).toBe(5)
    expect(normalizarArmadura(31)).toBe(-5)
  })

  it('mantiene la armadura recibida cuando el empate es exacto', () => {
    expect(normalizarArmadura(6)).toBe(6)
    expect(normalizarArmadura(-6)).toBe(-6)
  })
})

describe('transportarArmadura', () => {
  it('transporta Mi mayor cuatro semitonos abajo hasta Do mayor', () => {
    expect(transportarArmadura(4, -4)).toBe(0)
  })

  it('transporta La mayor tres semitonos arriba hasta Do mayor', () => {
    expect(transportarArmadura(3, 3)).toBe(0)
  })

  it('transporta Mi bemol mayor tres semitonos abajo hasta Do mayor', () => {
    expect(transportarArmadura(-3, -3)).toBe(0)
  })

  it('transporta una armadura sin alteraciones dos semitonos arriba a Re mayor', () => {
    expect(transportarArmadura(0, 2)).toBe(2)
  })
})

describe('transposicionMasSimple', () => {
  it('deja intacta una partitura que ya está en Do mayor', () => {
    expect(transposicionMasSimple(0)).toBe(0)
  })

  it('baja cuatro semitonos desde Mi mayor para llegar a Do mayor', () => {
    expect(transposicionMasSimple(4)).toBe(-4)
  })

  it('sube tres semitonos desde La mayor para llegar a Do mayor', () => {
    expect(transposicionMasSimple(3)).toBe(3)
  })

  it('sube dos semitonos desde Si bemol mayor para llegar a Do mayor', () => {
    expect(transposicionMasSimple(-2)).toBe(2)
  })

  it('elige el primer desplazamiento de menor magnitud en caso de empate', () => {
    expect(transposicionMasSimple(6)).toBe(6)
  })
})

describe('limitarTransposicion', () => {
  it('mantiene los valores dentro del rango del control', () => {
    expect(limitarTransposicion(0)).toBe(0)
    expect(limitarTransposicion(3)).toBe(3)
    expect(limitarTransposicion(-5)).toBe(-5)
  })

  it('recorta los valores fuera del rango y redondea los decimales', () => {
    expect(limitarTransposicion(9)).toBe(6)
    expect(limitarTransposicion(-9)).toBe(-6)
    expect(limitarTransposicion(2.6)).toBe(3)
    expect(limitarTransposicion(Number.NaN)).toBe(0)
  })
})

describe('alteracionesPorPaso', () => {
  it('aplica los sostenidos en el orden de la armadura', () => {
    expect(alteracionesPorPaso(2)).toEqual({ C: 1, D: 0, E: 0, F: 1, G: 0, A: 0, B: 0 })
  })

  it('aplica los bemoles en el orden inverso', () => {
    expect(alteracionesPorPaso(-3)).toEqual({ C: 0, D: 0, E: -1, F: 0, G: 0, A: -1, B: -1 })
  })
})

describe('escribirAlturaEnArmadura', () => {
  it('escribe las notas de la escala sin alteraciones', () => {
    expect(escribirAlturaEnArmadura(60, 0)).toEqual({ paso: 'C', alteracion: 0, octava: 4 })
    expect(escribirAlturaEnArmadura(66, 1)).toEqual({ paso: 'F', alteracion: 1, octava: 4 })
  })

  it('prefiere sostenidos en tonalidades sostenidas o neutras', () => {
    expect(escribirAlturaEnArmadura(61, 0)).toEqual({ paso: 'C', alteracion: 1, octava: 4 })
  })

  it('prefiere bemoles en tonalidades bemoles', () => {
    expect(escribirAlturaEnArmadura(61, -1)).toEqual({ paso: 'D', alteracion: -1, octava: 4 })
  })

  it('ajusta la octava al paso elegido', () => {
    expect(escribirAlturaEnArmadura(59, 0)).toEqual({ paso: 'B', alteracion: 0, octava: 3 })
  })
})

describe('describirArmadura', () => {
  it('describe la tónica y el número de alteraciones', () => {
    expect(describirArmadura(0)).toBe('Do mayor')
    expect(describirArmadura(4)).toBe('Mi mayor · 4♯')
    expect(describirArmadura(-3)).toBe('Mi♭ mayor · 3♭')
  })

  it('describe el enharmónico con menos alteraciones', () => {
    expect(describirArmadura(7)).toBe('Re♭ mayor · 5♭')
  })
})
