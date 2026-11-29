import { useEffect, useRef } from 'react'
import { ColoringModes, OpenSheetMusicDisplay } from 'opensheetmusicdisplay'
import { COLOR_SILENCIO, COLORES_POR_DEFECTO, NOTAS_NATURALES } from '../../core/constantes'
import type { EventoMusical } from '../../core/tipos'
import { GestorCursoresEncuentro } from './cursoresEncuentro'

/** Índice del primer evento de la línea de tiempo. */
const INDICE_PRIMER_EVENTO = 0

interface PropsVisorPartitura {
  xml: string | null
  timeline: EventoMusical[]
  indiceEventoActual: number
  mostrarEncuentros: boolean
}

/**
 * Visor de partitura basado en OpenSheetMusicDisplay.
 * Renderiza el MusicXML con las 7 notas coloreadas por nota base (RF-04),
 * muestra un cursor principal que sigue el evento actual y una ventana de
 * cursores auxiliares que señalan los próximos puntos de encuentro bimanual (RF-03).
 */
export function VisorPartitura({
  xml,
  timeline,
  indiceEventoActual,
  mostrarEncuentros,
}: PropsVisorPartitura) {
  const contenedorRef = useRef<HTMLDivElement>(null)
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null)
  const gestorRef = useRef<GestorCursoresEncuentro | null>(null)

  // Crea OSMD una única vez y configura los cursores (principal + auxiliares).
  useEffect(() => {
    if (!contenedorRef.current || osmdRef.current) {
      return
    }

    const coloresOrdenados = NOTAS_NATURALES.map((paso) => COLORES_POR_DEFECTO[paso])

    const osmd = new OpenSheetMusicDisplay(contenedorRef.current, {
      autoResize: true,
      backend: 'svg',
      coloringMode: ColoringModes.CustomColorSet,
      coloringEnabled: true,
      coloringSetCustom: [...coloresOrdenados, COLOR_SILENCIO],
    })

    osmdRef.current = osmd
    gestorRef.current = new GestorCursoresEncuentro(osmd)
    gestorRef.current.configurarCursores()
  }, [])

  // Carga y renderiza la partitura; detecta los encuentros y posiciona los cursores.
  useEffect(() => {
    const osmd = osmdRef.current
    const gestor = gestorRef.current

    if (!osmd || !xml) {
      return
    }

    let cancelado = false

    osmd
      .load(xml)
      .then(() => {
        if (cancelado) {
          return
        }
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
  }, [xml, timeline, mostrarEncuentros])

  // Actualiza el cursor principal y los auxiliares al cambiar el evento actual.
  useEffect(() => {
    const osmd = osmdRef.current
    const gestor = gestorRef.current

    if (!osmd || !xml) {
      return
    }

    posicionarCursor(osmd, indiceEventoActual)
    if (mostrarEncuentros) {
      gestor?.actualizar(indiceEventoActual, timeline)
    } else {
      gestor?.ocultar()
    }
  }, [indiceEventoActual, xml, timeline, mostrarEncuentros])

  return <div ref={contenedorRef} className="h-full w-full overflow-auto rounded-md bg-lienzo shadow-atril scroll-lienzo" />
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
