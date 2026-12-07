import type { IOSMDOptions } from 'opensheetmusicdisplay'
import type { PreferenciasVistaPartitura } from '../../core/musicxml/limpiadorPartitura'

/**
 * Nombres y abreviaturas de parte: en una partitura de piano para un solo
 * instrumento el rótulo "Piano" sobre el pentagrama solo ocupa espacio vertical.
 */
const MOSTRAR_NOMBRES_DE_PARTE = false

/**
 * Traduce las preferencias de presentación a opciones de OpenSheetMusicDisplay.
 *
 * Las dinámicas, los matices y los cifrados no tienen opción de dibujo en OSMD:
 * se eliminan del XML antes de cargarlo (ver `limpiadorPartitura`). El título y
 * la letra sí se pueden gobernar desde aquí, que evita reescribir el XML.
 *
 * @param preferencias Preferencias de presentación activas.
 * @returns Opciones de OSMD que solo afectan a la presentación.
 */
export function opcionesDePresentacion(preferencias: PreferenciasVistaPartitura): IOSMDOptions {
  return {
    drawTitle: preferencias.mostrarTituloYCreditos,
    drawCredits: preferencias.mostrarTituloYCreditos,
    drawSubtitle: preferencias.mostrarTituloYCreditos,
    drawComposer: preferencias.mostrarTituloYCreditos,
    drawLyricist: preferencias.mostrarTituloYCreditos,
    drawLyrics: preferencias.mostrarLetra,
    drawMetronomeMarks: preferencias.mostrarAnotaciones,
    drawPartNames: MOSTRAR_NOMBRES_DE_PARTE,
    drawPartAbbreviations: MOSTRAR_NOMBRES_DE_PARTE,
  }
}
