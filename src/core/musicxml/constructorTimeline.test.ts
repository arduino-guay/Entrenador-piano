import { describe, expect, it } from 'vitest'
import { construirTimeline } from './constructorTimeline'
import type { PartituraParseada } from './tipos'

/**
 * Crea una partitura mínima a mano para aislar el comportamiento del timeline.
 */
function crearPartituraDePrueba(): PartituraParseada {
  return {
    titulo: 'Prueba',
    pulsosPorNegra: 2,
    bpm: 120,
    pulsosPorCompas: 4,
    armaduraFifths: 0,
    cantidadNotas: 6,
    compases: [
      {
        indice: 1,
        elementos: [
          { duracion: 2, voz: 1, pentagrama: 1, esAcorde: false, esSilencio: false, altura: { paso: 'C', alteracion: 0, octava: 4 } },
          { duracion: 2, voz: 5, pentagrama: 2, esAcorde: false, esSilencio: false, altura: { paso: 'C', alteracion: 0, octava: 3 } },
          { duracion: 2, voz: 1, pentagrama: 1, esAcorde: false, esSilencio: false, altura: { paso: 'D', alteracion: 0, octava: 4 } },
          { duracion: 2, voz: 1, pentagrama: 1, esAcorde: true, esSilencio: false, altura: { paso: 'E', alteracion: 0, octava: 4 } },
        ],
      },
      {
        indice: 2,
        elementos: [
          { duracion: 2, voz: 1, pentagrama: 1, esAcorde: false, esSilencio: false, altura: { paso: 'G', alteracion: 0, octava: 4 } },
          { duracion: 2, voz: 5, pentagrama: 2, esAcorde: false, esSilencio: false, altura: { paso: 'G', alteracion: 0, octava: 3 } },
        ],
      },
    ],
  }
}

describe('construirTimeline', () => {
  it('agrupa notas simultáneas y ordena por onset', () => {
    const eventos = construirTimeline(crearPartituraDePrueba())

    expect(eventos).toHaveLength(3)
    expect(eventos[0].notas).toHaveLength(2)
    expect(eventos[1].notas).toHaveLength(2)
  })

  it('detecta la sincronía bimanual en el primer onset', () => {
    const eventos = construirTimeline(crearPartituraDePrueba())

    expect(eventos[0].esSincroniaBimanual).toBe(true)
    expect(eventos[0].compas).toBe(1)
    expect(eventos[0].instante.pulsos).toBe(0)
  })

  it('no marca como bimanual un acorde de una sola mano', () => {
    const eventos = construirTimeline(crearPartituraDePrueba())

    expect(eventos[1].esSincroniaBimanual).toBe(false)
  })

  it('guarda el onset relativo y la duración del compás en divisiones', () => {
    const eventos = construirTimeline(crearPartituraDePrueba())

    expect(eventos[1].onsetEnCompasDivisiones).toBe(2)
    expect(eventos[1].duracionCompasDivisiones).toBe(4)
    expect(eventos[2].onsetEnCompasDivisiones).toBe(0)
    expect(eventos[2].duracionCompasDivisiones).toBe(2)
  })

  it('calcula el onset del segundo compás', () => {
    const eventos = construirTimeline(crearPartituraDePrueba())

    expect(eventos[2].compas).toBe(2)
    expect(eventos[2].instante.pulsos).toBe(2)
    expect(eventos[2].esSincroniaBimanual).toBe(true)
  })
})
