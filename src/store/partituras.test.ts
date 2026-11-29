import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  eliminarPartitura,
  guardarPartitura,
  obtenerNombresPartituras,
  obtenerPartitura,
} from './partituras'

describe('persistencia de partituras', () => {
  beforeEach(async () => {
    for (const nombre of await obtenerNombresPartituras()) {
      await eliminarPartitura(nombre)
    }
  })

  it('guarda y recupera una partitura', async () => {
    await guardarPartitura('pieza', '<score-partwise/>')

    expect(await obtenerPartitura('pieza')).toBe('<score-partwise/>')
  })

  it('lista los nombres guardados', async () => {
    await guardarPartitura('pieza-a', 'a')
    await guardarPartitura('pieza-b', 'b')

    const nombres = await obtenerNombresPartituras()
    expect(nombres).toContain('pieza-a')
    expect(nombres).toContain('pieza-b')
  })

  it('elimina una partitura', async () => {
    await guardarPartitura('pieza', 'contenido')
    await eliminarPartitura('pieza')

    expect(await obtenerPartitura('pieza')).toBeUndefined()
  })
})
