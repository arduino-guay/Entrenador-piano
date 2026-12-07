/**
 * Limpieza del MusicXML para la presentación en pantalla (RF-10).
 *
 * OpenSheetMusicDisplay no ofrece ninguna opción para ocultar las dinámicas
 * (`mf`, `mp`, ...), las indicaciones de carácter (`dolce`, ...) ni los cifrados:
 * todas ellas se dibujan como parte del pentagrama. La única forma limpia de
 * eliminarlas en una web estática es quitarlas del árbol XML antes de entregarlo
 * al motor de renderizado.
 *
 * Punto clave: este módulo se usa **solo para pintar**. El XML original que se
 * analiza para construir la línea de tiempo y extraer el tempo no se toca, porque
 * los matices y las marcas de metrónomo viven dentro de `<direction>`.
 */

/** Preferencias de presentación de la partitura en pantalla. */
export interface PreferenciasVistaPartitura {
  /** Muestra la letra cantada bajo las notas. */
  mostrarLetra: boolean
  /** Muestra las anotaciones de expresión: dinámicas, matices, pedales, marcas de metrónomo, etc. */
  mostrarAnotaciones: boolean
  /** Muestra el título, el compositor y los créditos de la página. */
  mostrarTituloYCreditos: boolean
}

/** Etiqueta MusicXML de la letra asociada a una nota. */
const ETIQUETA_LETRA = 'lyric'

/** Etiqueta MusicXML de una indicación (dinámica, matiz, pedal, calderón, metrónomo, ...). */
const ETIQUETA_INDICACION = 'direction'

/** Etiqueta MusicXML de un cifrado armónico (símbolo de acorde). */
const ETIQUETA_CIFRADO = 'harmony'

/** Etiqueta MusicXML del bajo cifrado. */
const ETIQUETA_BAJO_CIFRADO = 'figured-bass'

/** Etiqueta MusicXML de los créditos de página (título, autor, copyright, ...). */
const ETIQUETA_CREDITO = 'credit'

/** Etiqueta que los navegadores insertan cuando el XML no es válido. */
const ETIQUETA_ERROR_PARSEO = 'parsererror'

/** Tipo MIME con el que se analiza el XML para poder consultar namespaces. */
const TIPO_MIME_XML = 'application/xml'

/** Comodín de namespace: las partituras pueden declarar el namespace MusicXML o no hacerlo. */
const NAMESPACE_COMODIN = '*'

/**
 * Calcula las etiquetas MusicXML que deben eliminarse según las preferencias.
 *
 * @param preferencias Preferencias de presentación activas.
 * @returns Lista de etiquetas a eliminar; vacía si no hay que limpiar nada.
 */
export function etiquetasAEliminar(preferencias: PreferenciasVistaPartitura): string[] {
  const etiquetas: string[] = []

  if (!preferencias.mostrarLetra) {
    etiquetas.push(ETIQUETA_LETRA)
  }

  if (!preferencias.mostrarAnotaciones) {
    etiquetas.push(ETIQUETA_INDICACION, ETIQUETA_CIFRADO, ETIQUETA_BAJO_CIFRADO)
  }

  if (!preferencias.mostrarTituloYCreditos) {
    etiquetas.push(ETIQUETA_CREDITO)
  }

  return etiquetas
}

/**
 * Devuelve una copia del MusicXML sin los elementos que ensucian la lectura.
 *
 * Nunca lanza: si el XML no se puede analizar (o el entorno no dispone de
 * `DOMParser`), se devuelve el texto original para que el visor siga funcionando.
 *
 * @param xml MusicXML original.
 * @param preferencias Preferencias de presentación activas.
 * @returns MusicXML listo para renderizar.
 */
export function limpiarPartituraParaVisualizacion(
  xml: string,
  preferencias: PreferenciasVistaPartitura,
): string {
  const etiquetas = etiquetasAEliminar(preferencias)

  if (etiquetas.length === 0 || typeof DOMParser === 'undefined') {
    return xml
  }

  const documento = new DOMParser().parseFromString(xml, TIPO_MIME_XML)

  if (documento.getElementsByTagName(ETIQUETA_ERROR_PARSEO).length > 0) {
    return xml
  }

  for (const etiqueta of etiquetas) {
    eliminarElementos(documento, etiqueta)
  }

  return new XMLSerializer().serializeToString(documento)
}

/**
 * Elimina del documento todos los elementos con la etiqueta indicada.
 *
 * Se consulta por namespace comodín para cubrir tanto MusicXML con `xmlns`
 * declarado como los archivos que lo omiten. La colección devuelta por el DOM es
 * "viva": se copia a un array antes de borrar para no saltarse elementos.
 *
 * @param documento Documento XML en el que se trabaja.
 * @param etiqueta Nombre del elemento a eliminar.
 */
function eliminarElementos(documento: Document, etiqueta: string): void {
  const elementos = Array.from(documento.getElementsByTagNameNS(NAMESPACE_COMODIN, etiqueta))

  for (const elemento of elementos) {
    elemento.parentNode?.removeChild(elemento)
  }
}
