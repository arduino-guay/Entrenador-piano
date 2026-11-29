// @vitest-environment jsdom
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { descomprimirMxl } from './descompresorMxl'

/** XML mínimo que simula la partitura raíz de un .mxl. */
const XML_PARTITURA = '<?xml version="1.0"?><score-partwise version="4.0"></score-partwise>'

/** Contenedor que apunta a la partitura raíz. */
const CONTENEDOR = '<?xml version="1.0"?><container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>'

/**
 * Genera un archivo .mxl en memoria (ZIP con container.xml + score.xml).
 */
async function crearMxl(): Promise<ArrayBuffer> {
  const zip = new JSZip()
  zip.file('META-INF/container.xml', CONTENEDOR)
  zip.file('score.xml', XML_PARTITURA)
  return zip.generateAsync({ type: 'arraybuffer' })
}

describe('descomprimirMxl', () => {
  it('extrae el XML raíz del archivo .mxl', async () => {
    const datos = await crearMxl()
    const texto = await descomprimirMxl(datos)

    expect(texto).toContain('score-partwise')
  })
})
