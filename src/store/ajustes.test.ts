// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { BPM_DEFECTO, MARGEN_SIMULTANEIDAD_DEFECTO_MS } from '../core/constantes'
import { CLAVE_ALMACENAMIENTO_AJUSTES, usarAlmacenAjustes } from './ajustes'

describe('almacén de ajustes', () => {
  beforeEach(() => {
    localStorage.clear()
    usarAlmacenAjustes.getState().reiniciarAjustes()
  })

  it('tiene valores por defecto', () => {
    const estado = usarAlmacenAjustes.getState()

    expect(estado.bpm).toBe(BPM_DEFECTO)
    expect(estado.seleccionManos).toBe('ambas')
    expect(estado.margenSimultaneidadMs).toBe(MARGEN_SIMULTANEIDAD_DEFECTO_MS)
  })

  it('actualiza el BPM', () => {
    usarAlmacenAjustes.getState().establecerBpm(90)

    expect(usarAlmacenAjustes.getState().bpm).toBe(90)
  })

  it('actualiza la selección de manos', () => {
    usarAlmacenAjustes.getState().establecerSeleccionManos('izquierda')

    expect(usarAlmacenAjustes.getState().seleccionManos).toBe('izquierda')
  })

  it('actualiza el margen de simultaneidad', () => {
    usarAlmacenAjustes.getState().establecerMargenSimultaneidad(150)

    expect(usarAlmacenAjustes.getState().margenSimultaneidadMs).toBe(150)
  })

  it('persiste los ajustes en localStorage', () => {
    usarAlmacenAjustes.getState().establecerBpm(72)

    const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO_AJUSTES)
    expect(guardado).toContain('72')
  })
})
