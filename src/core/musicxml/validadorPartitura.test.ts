import { describe, expect, it } from 'vitest'
import {
  LIMITE_MAXIMO_COMPASES,
  LIMITE_MAXIMO_NOTAS,
  TAMANO_MAXIMO_ARCHIVO_BYTES,
} from '../constantes'
import type { PartituraParseada } from './tipos'
import { validarComplejidadPartitura, validarTamanioArchivo } from './validadorPartitura'

/** Crea una partitura vacía y válida para las pruebas. */
function partituraVacia(): PartituraParseada {
  return { titulo: '', pulsosPorNegra: 2, bpm: 120, pulsosPorCompas: 4, armaduraFifths: 0, compases: [], cantidadNotas: 0 }
}

describe('validarTamanioArchivo', () => {
  it('acepta archivos dentro del límite', () => {
    expect(validarTamanioArchivo(TAMANO_MAXIMO_ARCHIVO_BYTES - 1).esValida).toBe(true)
  })

  it('rechaza archivos que superan el límite', () => {
    expect(validarTamanioArchivo(TAMANO_MAXIMO_ARCHIVO_BYTES + 1).esValida).toBe(false)
  })
})

describe('validarComplejidadPartitura', () => {
  it('acepta partituras sencillas', () => {
    expect(validarComplejidadPartitura(partituraVacia()).esValida).toBe(true)
  })

  it('rechaza partituras con demasiadas notas', () => {
    const partitura = partituraVacia()
    partitura.cantidadNotas = LIMITE_MAXIMO_NOTAS + 1

    expect(validarComplejidadPartitura(partitura).esValida).toBe(false)
  })

  it('rechaza partituras con demasiados compases', () => {
    const partitura = partituraVacia()
    partitura.compases = Array.from(
      { length: LIMITE_MAXIMO_COMPASES + 1 },
      (_, indice) => ({ indice: indice + 1, elementos: [] }),
    )

    expect(validarComplejidadPartitura(partitura).esValida).toBe(false)
  })
})
