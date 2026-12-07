import { describe, expect, it } from 'vitest'
import { opcionesDePresentacion } from './opcionesPresentacion'

describe('opcionesDePresentacion', () => {
  it('oculta título, créditos, letra y marcas de metrónomo con la vista limpia', () => {
    const opciones = opcionesDePresentacion({
      mostrarLetra: false,
      mostrarAnotaciones: false,
      mostrarTituloYCreditos: false,
    })

    expect(opciones.drawTitle).toBe(false)
    expect(opciones.drawCredits).toBe(false)
    expect(opciones.drawSubtitle).toBe(false)
    expect(opciones.drawComposer).toBe(false)
    expect(opciones.drawLyricist).toBe(false)
    expect(opciones.drawLyrics).toBe(false)
    expect(opciones.drawMetronomeMarks).toBe(false)
    expect(opciones.drawPartNames).toBe(false)
  })

  it('muestra letra, créditos y marcas de metrónomo cuando se piden', () => {
    const opciones = opcionesDePresentacion({
      mostrarLetra: true,
      mostrarAnotaciones: true,
      mostrarTituloYCreditos: true,
    })

    expect(opciones.drawTitle).toBe(true)
    expect(opciones.drawCredits).toBe(true)
    expect(opciones.drawLyrics).toBe(true)
    expect(opciones.drawMetronomeMarks).toBe(true)
  })
})
