import { useRef, type ReactNode } from 'react'
import type { PreferenciasVistaPartitura } from '../../core/musicxml/limpiadorPartitura'
import type { Mano } from '../../core/tipos'
import { GrupoVista } from './GrupoVista'
import { SelectorTransposicion } from './SelectorTransposicion'

/** Incremento/decremento del BPM con los botones táctiles. */
const INCREMENTO_BPM = 1

interface PropsControles {
  bpm: number
  seleccionManos: Mano
  transposicion: number
  armaduraFifths: number
  estadoMidi: string
  reproduciendo: boolean
  hayPartitura: boolean
  enEspera: boolean
  preferenciasVista: PreferenciasVistaPartitura
  alCambiarBpm: (bpm: number) => void
  alCambiarManos: (manos: Mano) => void
  alCambiarTransposicion: (semitones: number) => void
  alSimplificarArmadura: () => void
  alCargarArchivo: (archivo: File) => void
  alConectarMidi: () => void
  alPrevisualizar: () => void
  alDetenerPrevisualizacion: () => void
  alIniciarEspera: () => void
  alDetener: () => void
  alCambiarMostrarLetra: (mostrar: boolean) => void
  alCambiarMostrarAnotaciones: (mostrar: boolean) => void
  alCambiarMostrarTitulo: (mostrar: boolean) => void
  /** Contenido adicional de la barra (p. ej. el metrónomo). */
  children?: ReactNode
}

/**
 * Barra superior compacta con los controles esenciales de práctica (RF-07).
 * Los botones se deshabilitan cuando su acción no tiene sentido en el contexto.
 */
export function Controles(props: PropsControles) {
  const entradaArchivoRef = useRef<HTMLInputElement>(null)

  return (
    <header className="flex min-h-12 flex-wrap items-center gap-2 border-b border-white/10 bg-panel px-3 py-2 shadow-ambiental">
      <h1 className="text-base font-semibold">Entrenador de Piano</h1>

      <input
        ref={entradaArchivoRef}
        type="file"
        accept=".musicxml,.xml,.mxl"
        className="hidden"
        onChange={(evento) => {
          const archivo = evento.target.files?.[0]
          if (archivo) {
            props.alCargarArchivo(archivo)
          }
        }}
      />

      <button type="button" className="btn-tactil" onClick={() => entradaArchivoRef.current?.click()}>
        Cargar
      </button>

      <label className="flex items-center gap-1 text-sm">
        Manos
        <select
          value={props.seleccionManos}
          onChange={(evento) => props.alCambiarManos(evento.target.value as Mano)}
          className="min-h-11 rounded-md bg-fondo px-2 text-slate-200 ring-1 ring-white/15"
        >
          <option value="ambas">Ambas</option>
          <option value="derecha">Derecha</option>
          <option value="izquierda">Izquierda</option>
        </select>
      </label>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="btn-tactil"
          onClick={() => props.alCambiarBpm(props.bpm - INCREMENTO_BPM)}
        >
          -
        </button>
        <span className="numeros-tabulares w-14 text-center text-sm">{props.bpm} BPM</span>
        <button
          type="button"
          className="btn-tactil"
          onClick={() => props.alCambiarBpm(props.bpm + INCREMENTO_BPM)}
        >
          +
        </button>
      </div>

      <SelectorTransposicion
        transposicion={props.transposicion}
        armaduraFifths={props.armaduraFifths}
        hayPartitura={props.hayPartitura}
        alCambiarTransposicion={props.alCambiarTransposicion}
        alSimplificarArmadura={props.alSimplificarArmadura}
      />

      <button type="button" className="btn-tactil" onClick={props.alConectarMidi}>
        Conectar piano
      </button>

      <button
        type="button"
        className="btn-tactil"
        onClick={props.alIniciarEspera}
        disabled={!props.hayPartitura || props.enEspera}
      >
        Practicar
      </button>
      <button
        type="button"
        className="btn-tactil"
        onClick={props.alDetener}
        disabled={!props.enEspera}
      >
        Detener
      </button>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="btn-tactil inline-flex items-center justify-center"
          onClick={props.alPrevisualizar}
          disabled={!props.hayPartitura || props.reproduciendo}
          aria-label="Previsualizar"
        >
          <IconoReproducir />
        </button>
        <button
          type="button"
          className="btn-tactil inline-flex items-center justify-center"
          onClick={props.alDetenerPrevisualizacion}
          disabled={!props.reproduciendo}
          aria-label="Detener previsualización"
        >
          <IconoDetener />
        </button>
      </div>

      <GrupoVista
        preferencias={props.preferenciasVista}
        alCambiarLetra={props.alCambiarMostrarLetra}
        alCambiarAnotaciones={props.alCambiarMostrarAnotaciones}
        alCambiarTitulo={props.alCambiarMostrarTitulo}
      />

      <span className="numeros-tabulares text-xs text-slate-400">{props.estadoMidi}</span>

      {props.children}
    </header>
  )
}

/** Icono de reproducción (play). */
function IconoReproducir() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
    </svg>
  )
}

/** Icono de detención (stop). */
function IconoDetener() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3" y="3" width="10" height="10" fill="currentColor" />
    </svg>
  )
}
