import { useEffect, useMemo, useRef } from 'react'
import { OpenSheetMusicDisplay, TransposeCalculator } from 'opensheetmusicdisplay'
import { COLOR_SILENCIO, COLORES_POR_DEFECTO } from '../../core/constantes'
import {
  limpiarPartituraParaVisualizacion,
  type PreferenciasVistaPartitura,
} from '../../core/musicxml/limpiadorPartitura'
import { pasoDesdeNumeroMidi } from '../../core/notas/nota'
import type { EventoMusical } from '../../core/tipos'
import { GestorCursoresEncuentro } from './cursoresEncuentro'
import { opcionesDePresentacion } from './opcionesPresentacion'

/** Índice del primer evento de la línea de tiempo. */
const INDICE_PRIMER_EVENTO = 0

interface PropsVisorPartitura {
  xml: string | null
  timeline: EventoMusical[]
  indiceEventoActual: number
  mostrarEncuentros: boolean
  /** Preferencias de presentación: qué elementos de la partitura se dibujan. */
  preferenciasVista: PreferenciasVistaPartitura
  /** Semitonos de transposición aplicados al dibujo de la partitura. */
  transposicion: number
}

/**
 * Visor de partitura basado en OpenSheetMusicDisplay.
 * Renderiza el MusicXML con las 7 notas coloreadas por nota base (RF-04),
 * transportado con la API de OSMD, muestra un cursor principal que sigue el
 * evento actual y una ventana de cursores auxiliares que señalan los próximos
 * puntos de encuentro bimanual (RF-03).
 */
export function VisorPartitura({
  xml,
  timeline,
  indiceEventoActual,
  mostrarEncuentros,
  preferenciasVista,
  transposicion,
}: PropsVisorPartitura) {
  const contenedorRef = useRef<HTMLDivElement>(null)
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null)
  const gestorRef = useRef<GestorCursoresEncuentro | null>(null)

  // El XML limpio solo se usa para pintar: el análisis del tempo y de la línea de
  // tiempo trabaja siempre sobre el XML original (RF-10).
  const xmlParaMostrar = useMemo(
    () => (xml ? limpiarPartituraParaVisualizacion(xml, preferenciasVista) : null),
    [xml, preferenciasVista],
  )

  // Crea OSMD una única vez y configura los cursores (principal + auxiliares).
  useEffect(() => {
    if (!contenedorRef.current || osmdRef.current) {
      return
    }

    const osmd = new OpenSheetMusicDisplay(contenedorRef.current, {
      autoResize: true,
      backend: 'svg',
      // El coloreado se hace nota a nota con NoteheadColor: el modo
      // CustomColorSet de OSMD pinta según la altura sin transportar.
      coloringEnabled: true,
    })

    // Habilita el transporte por semitonos con el calculador por defecto de OSMD.
    osmd.TransposeCalculator = new TransposeCalculator()

    osmdRef.current = osmd
    gestorRef.current = new GestorCursoresEncuentro(osmd)
    gestorRef.current.configurarCursores()
  }, [])

  // Carga y renderiza la partitura; detecta los encuentros y posiciona los cursores.
  useEffect(() => {
    const osmd = osmdRef.current
    const gestor = gestorRef.current

    if (!osmd || !xmlParaMostrar) {
      return
    }

    let cancelado = false

    // Las opciones de presentación se aplican antes del render para que también
    // surtan efecto cuando solo cambian las preferencias y no la partitura.
    osmd.setOptions(opcionesDePresentacion(preferenciasVista))

    osmd
      .load(xmlParaMostrar)
      .then(() => {
        if (cancelado) {
          return
        }

        // La transposición se aplica sobre las notas originales; un primer
        // render calcula TransposedPitch y un segundo aplica los colores ya
        // transportados. Ambos son síncronos, así que no hay parpadeo visible.
        osmd.Sheet.Transpose = transposicion
        osmd.render()
        colorearPartituraTransportada(osmd)
        osmd.render()

        osmd.enableOrDisableCursors(true)
        posicionarCursor(osmd, indiceEventoActual)
        if (mostrarEncuentros) {
          gestor?.actualizar(indiceEventoActual, timeline)
        } else {
          gestor?.ocultar()
        }
      })
      .catch((error: unknown) => {
        console.error('No se pudo renderizar la partitura.', error)
      })

    return () => {
      cancelado = true
    }
  }, [xmlParaMostrar, preferenciasVista, timeline, mostrarEncuentros, transposicion])

  // Actualiza el cursor principal y los auxiliares al cambiar el evento actual.
  useEffect(() => {
    const osmd = osmdRef.current
    const gestor = gestorRef.current

    if (!osmd || !xmlParaMostrar) {
      return
    }

    posicionarCursor(osmd, indiceEventoActual)
    if (mostrarEncuentros) {
      gestor?.actualizar(indiceEventoActual, timeline)
    } else {
      gestor?.ocultar()
    }
  }, [indiceEventoActual, xmlParaMostrar, timeline, mostrarEncuentros])

  return <div ref={contenedorRef} className="h-full w-full overflow-auto rounded-md bg-lienzo shadow-atril scroll-lienzo" />
}

/**
 * Colorea cada nota con el color de su altura ya transportada (RF-04).
 *
 * OSMD calcula `TransposedPitch` al renderizar; a partir de su letra natural se
 * asigna el color de la nota base, ignorando octava y alteración. Los silencios
 * reciben el color reservado para ellos.
 *
 * @param osmd Instancia de OpenSheetMusicDisplay ya renderizada y transportada.
 */
function colorearPartituraTransportada(osmd: OpenSheetMusicDisplay): void {
  for (const instrumento of osmd.Sheet.Instruments) {
    for (const voz of instrumento.Voices) {
      for (const entrada of voz.VoiceEntries) {
        for (const nota of entrada.Notes) {
          if (nota.isRest()) {
            nota.NoteheadColor = COLOR_SILENCIO
            continue
          }

          const fundamental = nota.TransposedPitch?.FundamentalNote ?? nota.Pitch.FundamentalNote
          nota.NoteheadColor = COLORES_POR_DEFECTO[pasoDesdeNumeroMidi(fundamental)]
        }
      }
    }
  }
}

/**
 * Posiciona el cursor principal de OSMD en el evento indicado y lo hace visible.
 */
function posicionarCursor(osmd: OpenSheetMusicDisplay, indiceEvento: number): void {
  try {
    osmd.cursor.reset()
    for (let indice = INDICE_PRIMER_EVENTO; indice < indiceEvento; indice++) {
      osmd.cursor.next()
    }
    osmd.cursor.show()
  } catch {
    // El cursor puede no estar listo en algún instante; se ignora sin romper la UI.
  }
}
