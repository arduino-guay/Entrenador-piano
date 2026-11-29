import {
  CANTIDAD_SEMITONOS_OCTAVA,
  TECLA_VIRTUAL_INFERIOR,
  TECLA_VIRTUAL_SUPERIOR,
} from '../../core/constantes'

interface PropsTecladoVirtual {
  notasEsperadasDerecha: number[]
  notasEsperadasIzquierda: number[]
  notasAcertadas: number[]
  notasErroneas: number[]
  teclasPulsadas: number[]
  teclasEscala: number[]
  mostrarEscala: boolean
}

/** Clases de altura (0-11) de las teclas negras del piano. */
const CLASES_TECLAS_NEGRAS = new Set([1, 3, 6, 8, 10])

const ALTURA_TECLA_BLANCA = 100
const ALTURA_TECLA_NEGRA = 62
const ANCHO_TECLA_BLANCA = 24
const ANCHO_TECLA_NEGRA = 15

/** Colores por estado de tecla (la semántica verde/ámbar/rojo queda reservada al feedback). */
const COLOR_TECLA_NORMAL_BLANCA = '#F8FAFC'
const COLOR_TECLA_NORMAL_NEGRA = '#111827'
const COLOR_ESPERADA_DERECHA = '#3B82F6'
const COLOR_ESPERADA_IZQUIERDA = '#EC4899'
const COLOR_ACIERTO = '#22C55E'
const COLOR_ERROR = '#EF4444'
const COLOR_ESCALA_BLANCA = '#A5F3FC'
const COLOR_ESCALA_NEGRA = '#0E7490'

/** Estado visual de una tecla. */
type EstadoTecla =
  | 'normal'
  | 'esperadaDerecha'
  | 'esperadaIzquierda'
  | 'acierto'
  | 'error'
  | 'escala'

/**
 * Indica si un número MIDI corresponde a una tecla negra del piano.
 */
function esTeclaNegra(numeroMidi: number): boolean {
  return CLASES_TECLAS_NEGRAS.has(numeroMidi % CANTIDAD_SEMITONOS_OCTAVA)
}

/**
 * Teclado virtual de piano en SVG.
 * Distingue teclas esperadas por mano (derecha/izquierda), acertadas, erróneas
 * y la escala de la armadura (RF-06).
 */
export function TecladoVirtual(props: PropsTecladoVirtual) {
  // Mapa de número MIDI al índice de tecla blanca, para calcular posiciones.
  const indiceBlancaPorMidi = new Map<number, number>()
  let contadorBlancas = 0

  for (let midi = TECLA_VIRTUAL_INFERIOR; midi <= TECLA_VIRTUAL_SUPERIOR; midi++) {
    if (!esTeclaNegra(midi)) {
      indiceBlancaPorMidi.set(midi, contadorBlancas)
      contadorBlancas++
    }
  }

  const anchoTotal = contadorBlancas * ANCHO_TECLA_BLANCA

  const posicionX = (midi: number): number => {
    if (esTeclaNegra(midi)) {
      const blancaAnterior = indiceBlancaPorMidi.get(midi - 1) ?? 0
      return (blancaAnterior + 1) * ANCHO_TECLA_BLANCA - ANCHO_TECLA_NEGRA / 2
    }
    return (indiceBlancaPorMidi.get(midi) ?? 0) * ANCHO_TECLA_BLANCA
  }

  const estadoDeTecla = (midi: number): EstadoTecla => {
    if (props.notasErroneas.includes(midi)) {
      return 'error'
    }
    if (props.notasAcertadas.includes(midi)) {
      return 'acierto'
    }
    if (props.notasEsperadasDerecha.includes(midi)) {
      return 'esperadaDerecha'
    }
    if (props.notasEsperadasIzquierda.includes(midi)) {
      return 'esperadaIzquierda'
    }
    if (props.mostrarEscala && props.teclasEscala.includes(midi)) {
      return 'escala'
    }
    return 'normal'
  }

  const colorDeTecla = (estado: EstadoTecla, esNegra: boolean): string => {
    switch (estado) {
      case 'error':
        return COLOR_ERROR
      case 'acierto':
        return COLOR_ACIERTO
      case 'esperadaDerecha':
        return COLOR_ESPERADA_DERECHA
      case 'esperadaIzquierda':
        return COLOR_ESPERADA_IZQUIERDA
      case 'escala':
        return esNegra ? COLOR_ESCALA_NEGRA : COLOR_ESCALA_BLANCA
      default:
        return esNegra ? COLOR_TECLA_NORMAL_NEGRA : COLOR_TECLA_NORMAL_BLANCA
    }
  }

  const teclas: number[] = []
  for (let midi = TECLA_VIRTUAL_INFERIOR; midi <= TECLA_VIRTUAL_SUPERIOR; midi++) {
    teclas.push(midi)
  }

  return (
    <svg
      viewBox={`0 0 ${anchoTotal} ${ALTURA_TECLA_BLANCA}`}
      className="h-full w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label="Teclado virtual"
    >
      {teclas
        .filter((midi) => !esTeclaNegra(midi))
        .map((midi) => {
          const pulsada = props.teclasPulsadas.includes(midi)
          return (
            <rect
              key={midi}
              x={posicionX(midi)}
              y={0}
              width={ANCHO_TECLA_BLANCA}
              height={ALTURA_TECLA_BLANCA}
              fill={colorDeTecla(estadoDeTecla(midi), false)}
              stroke={pulsada ? '#FFFFFF' : '#111827'}
              strokeWidth={pulsada ? 3 : 1}
              data-midi={midi}
            />
          )
        })}
      {teclas
        .filter((midi) => esTeclaNegra(midi))
        .map((midi) => {
          const pulsada = props.teclasPulsadas.includes(midi)
          return (
            <rect
              key={midi}
              x={posicionX(midi)}
              y={0}
              width={ANCHO_TECLA_NEGRA}
              height={ALTURA_TECLA_NEGRA}
              fill={colorDeTecla(estadoDeTecla(midi), true)}
              stroke={pulsada ? '#FFFFFF' : '#111827'}
              strokeWidth={pulsada ? 3 : 1}
              data-midi={midi}
            />
          )
        })}
    </svg>
  )
}
