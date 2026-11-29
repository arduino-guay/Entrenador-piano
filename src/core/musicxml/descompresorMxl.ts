import JSZip from 'jszip'

/** Ruta del contenedor de un archivo `.mxl` (MusicXML comprimido). */
const RUTA_CONTENEDOR_MXL = 'META-INF/container.xml'

/**
 * Descomprime un archivo `.mxl` y devuelve el texto XML de la partitura raíz.
 *
 * Un `.mxl` es un ZIP con un `container.xml` que apunta al MusicXML principal.
 *
 * @param datos Contenido binario del archivo `.mxl`.
 * @returns Texto XML de la partitura raíz.
 */
export async function descomprimirMxl(datos: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(datos)

  const contenedor = zip.file(RUTA_CONTENEDOR_MXL)
  if (!contenedor) {
    throw new Error(`El archivo .mxl no contiene ${RUTA_CONTENEDOR_MXL}.`)
  }

  const textoContenedor = await contenedor.async('string')
  const rutaPartitura = extraerRutaRaiz(textoContenedor)

  const archivoPartitura = zip.file(rutaPartitura)
  if (!archivoPartitura) {
    throw new Error(`No se encontró la partitura raíz "${rutaPartitura}" dentro del .mxl.`)
  }

  return archivoPartitura.async('string')
}

/**
 * Extrae la ruta del `rootfile` principal desde el `container.xml`.
 */
function extraerRutaRaiz(textoContenedor: string): string {
  const documento = new DOMParser().parseFromString(textoContenedor, 'application/xml')
  const rootfile = documento.getElementsByTagName('rootfile')[0]
  const ruta = rootfile?.getAttribute('full-path')

  if (!ruta) {
    throw new Error('El container.xml no define un <rootfile> con full-path.')
  }

  return ruta
}
