// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { analizarMusicxml } from './analizadorMusicxml'
import { construirTimeline } from './constructorTimeline'
import partituraSimple from './fixtures/partitura-simple.xml?raw'
import { BPM_POR_DEFECTO_MUSICXML } from '../constantes'

describe('analizarMusicxml', () => {
  it('extrae título, divisiones, compases y cantidad de notas', () => {
    const partitura = analizarMusicxml(partituraSimple)

    expect(partitura.titulo).toBe('Prueba simple')
    expect(partitura.pulsosPorNegra).toBe(2)
    expect(partitura.compases).toHaveLength(2)
    expect(partitura.cantidadNotas).toBe(6)
    expect(partitura.bpm).toBe(BPM_POR_DEFECTO_MUSICXML)
    expect(partitura.pulsosPorCompas).toBe(4)
  })

  it('extrae el tempo de la partitura cuando se define', () => {
    const xml =
      '<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions></attributes><direction><sound tempo="100"/></direction><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><voice>1</voice><type>quarter</type><staff>1</staff></note></measure></part></score-partwise>'

    expect(analizarMusicxml(xml).bpm).toBe(100)
  })

  it('usa 4/4 por defecto cuando la partitura no define compás', () => {
    const xml =
      '<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><voice>1</voice><type>quarter</type><staff>1</staff></note></measure></part></score-partwise>'

    expect(analizarMusicxml(xml).pulsosPorCompas).toBe(4)
  })

  it('lanza error con un XML no válido', () => {
    expect(() => analizarMusicxml('<score-partwise>')).toThrow('XML')
  })

  it('construye el timeline desde el fixture con onset y bimanualidad correctos', () => {
    const partitura = analizarMusicxml(partituraSimple)
    const eventos = construirTimeline(partitura)

    expect(eventos).toHaveLength(3)
    expect(eventos[0].esSincroniaBimanual).toBe(true)
    expect(eventos[0].compas).toBe(1)
    expect(eventos[2].instante.pulsos).toBe(4)
    expect(eventos[2].esSincroniaBimanual).toBe(true)
  })
})
