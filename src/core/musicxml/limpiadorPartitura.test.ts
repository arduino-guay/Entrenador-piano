// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  etiquetasAEliminar,
  limpiarPartituraParaVisualizacion,
  type PreferenciasVistaPartitura,
} from './limpiadorPartitura'

/** Preferencias que no limpian nada (todo visible). */
const PREFERENCIAS_COMPLETAS: PreferenciasVistaPartitura = {
  mostrarLetra: true,
  mostrarAnotaciones: true,
  mostrarTituloYCreditos: true,
}

/** Preferencias de presentación limpia: sin letra, sin anotaciones y sin créditos. */
const PREFERENCIAS_LIMPIAS: PreferenciasVistaPartitura = {
  mostrarLetra: false,
  mostrarAnotaciones: false,
  mostrarTituloYCreditos: false,
}

/** Partitura mínima con todos los elementos que ensucian la lectura. */
const XML_CON_RUIDO = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <credit page="1"><credit-words>Copyleft</credit-words></credit>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>1</divisions>
        <key><fifths>0</fifths></key>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>G</sign><line>2</line></clef>
      </attributes>
      <direction placement="below"><direction-type><dynamics><mf/></dynamics></direction-type></direction>
      <direction placement="above"><direction-type><words>dolce</words></direction-type></direction>
      <harmony><root><root-step>C</root-step></root><kind>major</kind></harmony>
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>4</duration>
        <type>whole</type>
        <lyric><text>Can</text></lyric>
      </note>
      <note>
        <pitch><step>E</step><octave>4</octave></pitch>
        <duration>4</duration>
        <type>whole</type>
      </note>
    </measure>
  </part>
</score-partwise>`

/**
 * Analiza el XML resultante para poder inspeccionarlo en las pruebas.
 *
 * @param xml MusicXML devuelto por el limpiador.
 * @returns Documento XML navegable.
 */
function analizar(xml: string): Document {
  return new DOMParser().parseFromString(xml, 'application/xml')
}

/**
 * Cuenta cuántas veces aparece una etiqueta en el XML dado.
 *
 * @param xml MusicXML a inspeccionar.
 * @param etiqueta Nombre del elemento buscado.
 * @returns Número de apariciones.
 */
function contarEtiquetas(xml: string, etiqueta: string): number {
  return analizar(xml).getElementsByTagNameNS('*', etiqueta).length
}

describe('etiquetasAEliminar', () => {
  it('no elimina nada cuando todas las preferencias están activas', () => {
    expect(etiquetasAEliminar(PREFERENCIAS_COMPLETAS)).toEqual([])
  })

  it('elimina letra, anotaciones, cifrados y créditos con la vista limpia', () => {
    expect(etiquetasAEliminar(PREFERENCIAS_LIMPIAS)).toEqual([
      'lyric',
      'direction',
      'harmony',
      'figured-bass',
      'credit',
    ])
  })

  it('permite ocultar solo la letra', () => {
    expect(etiquetasAEliminar({ ...PREFERENCIAS_COMPLETAS, mostrarLetra: false })).toEqual(['lyric'])
  })
})

describe('limpiarPartituraParaVisualizacion', () => {
  it('devuelve el mismo texto si no hay nada que limpiar', () => {
    expect(limpiarPartituraParaVisualizacion(XML_CON_RUIDO, PREFERENCIAS_COMPLETAS)).toBe(XML_CON_RUIDO)
  })

  it('quita letra, dinámicas, indicaciones, cifrados y créditos', () => {
    const limpio = limpiarPartituraParaVisualizacion(XML_CON_RUIDO, PREFERENCIAS_LIMPIAS)

    expect(contarEtiquetas(limpio, 'lyric')).toBe(0)
    expect(contarEtiquetas(limpio, 'direction')).toBe(0)
    expect(contarEtiquetas(limpio, 'dynamics')).toBe(0)
    expect(contarEtiquetas(limpio, 'words')).toBe(0)
    expect(contarEtiquetas(limpio, 'harmony')).toBe(0)
    expect(contarEtiquetas(limpio, 'credit')).toBe(0)
    expect(limpio).not.toContain('dolce')
  })

  it('conserva las notas, los compases y los atributos musicales', () => {
    const limpio = limpiarPartituraParaVisualizacion(XML_CON_RUIDO, PREFERENCIAS_LIMPIAS)

    expect(contarEtiquetas(limpio, 'note')).toBe(2)
    expect(contarEtiquetas(limpio, 'measure')).toBe(1)
    expect(contarEtiquetas(limpio, 'clef')).toBe(1)
    expect(contarEtiquetas(limpio, 'pitch')).toBe(2)
    expect(limpio).toContain('score-partwise')
  })

  it('respeta la preferencia de mostrar anotaciones y eliminar solo la letra', () => {
    const limpio = limpiarPartituraParaVisualizacion(XML_CON_RUIDO, {
      ...PREFERENCIAS_COMPLETAS,
      mostrarLetra: false,
    })

    expect(contarEtiquetas(limpio, 'lyric')).toBe(0)
    expect(contarEtiquetas(limpio, 'direction')).toBe(2)
    expect(contarEtiquetas(limpio, 'harmony')).toBe(1)
    expect(contarEtiquetas(limpio, 'credit')).toBe(1)
  })

  it('devuelve el original si el XML no es válido', () => {
    const roto = '<score-partwise><part><measure></score-partwise>'

    expect(limpiarPartituraParaVisualizacion(roto, PREFERENCIAS_LIMPIAS)).toBe(roto)
  })

  it('elimina los elementos cuando el documento declara el namespace MusicXML', () => {
    const conNamespace = XML_CON_RUIDO.replace(
      '<score-partwise version="4.0">',
      '<score-partwise version="4.0" xmlns="http://www.musicxml.org/ns/musicxml">',
    )

    const limpio = limpiarPartituraParaVisualizacion(conNamespace, PREFERENCIAS_LIMPIAS)

    expect(contarEtiquetas(limpio, 'lyric')).toBe(0)
    expect(contarEtiquetas(limpio, 'note')).toBe(2)
  })
})
