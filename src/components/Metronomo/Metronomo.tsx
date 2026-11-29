import type { PulsoMetronomo, SubdivisionMetronomo } from '../../core/tipos'

/** Etiquetas legibles de cada subdivisión del metrónomo. */
const ETIQUETAS_SUBDIVISION: Record<SubdivisionMetronomo, string> = {
  1: 'Negra',
  2: 'Corcheas',
  3: 'Tresillos',
  4: 'Semicorcheas',
}

/** Subdivisiones disponibles, en orden. */
const SUBDIVISIONES: readonly SubdivisionMetronomo[] = [1, 2, 3, 4]

/** Cantidad de pulsos principales mostrados en el indicador visual. */
const CANTIDAD_PULSOS_VISUALES = 4

/** Índice del primer pulso visual (el acento del compás). */
const INDICE_PRIMER_PULSO = 0

interface PropsMetronomo {
  activo: boolean
  subdivision: SubdivisionMetronomo
  pulso: PulsoMetronomo | null
  alAlternar: () => void
  alCambiarSubdivision: (subdivision: SubdivisionMetronomo) => void
}

/**
 * Control e indicador visual del metrónomo (RF-08).
 * Botón de encendido/apagado, selector de subdivisión y luces de pulso por compás.
 */
export function Metronomo(props: PropsMetronomo) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={`btn-tactil inline-flex items-center gap-1.5 ${props.activo ? 'bg-slate-700' : ''}`}
        onClick={props.alAlternar}
        aria-pressed={props.activo}
        aria-label={props.activo ? 'Detener metrónomo' : 'Iniciar metrónomo'}
      >
        <IconoMetronomo />
        <span>Metrónomo</span>
      </button>

      <select
        className="min-h-11 rounded-md bg-fondo px-2 text-slate-200 ring-1 ring-white/15"
        value={props.subdivision}
        onChange={(evento) =>
          props.alCambiarSubdivision(Number(evento.target.value) as SubdivisionMetronomo)
        }
        aria-label="Subdivisión del metrónomo"
      >
        {SUBDIVISIONES.map((subdivision) => (
          <option key={subdivision} value={subdivision}>
            {ETIQUETAS_SUBDIVISION[subdivision]}
          </option>
        ))}
      </select>

      <IndicadorPulso activo={props.activo} pulso={props.pulso} />
    </div>
  )
}

interface PropsIndicadorPulso {
  activo: boolean
  pulso: PulsoMetronomo | null
}

/**
 * Indicador visual de 4 luces, una por pulso del compás.
 * La luz activa se enciende con el pulso; el acento (primer pulso) es mayor.
 */
function IndicadorPulso(props: PropsIndicadorPulso) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label="Indicador de pulso del metrónomo">
      {Array.from({ length: CANTIDAD_PULSOS_VISUALES }, (_, indice) => {
        const esPulsoActivo = props.activo && props.pulso?.pulsoEnCompas === indice
        const esAcento = indice === INDICE_PRIMER_PULSO

        // La luz de subdivisión intermedia es más tenue que la del pulso principal.
        const brillo = esPulsoActivo
          ? props.pulso?.esSubdivisionIntermedia
            ? 'bg-slate-400'
            : 'bg-lienzo'
          : 'bg-slate-700'

        return (
          <span
            key={indice}
            className={`inline-block rounded-full transition-colors ${esAcento ? 'h-3 w-3' : 'h-2.5 w-2.5'} ${brillo} ${esAcento ? 'ring-1 ring-white/30' : ''}`}
          />
        )
      })}
    </div>
  )
}

/** Icono de metrónomo (triángulo con péndulo). */
function IconoMetronomo() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5 L13.5 14.5 H2.5 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8" y1="3" x2="9.5" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="9.8" cy="12.5" r="1.1" fill="currentColor" />
    </svg>
  )
}
