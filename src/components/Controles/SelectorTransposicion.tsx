import { useEffect, useState } from 'react'
import { BASE_NUMERICA, LIMITE_SEMITONOS_TRANSPORTE } from '../../core/constantes'
import { describirArmadura } from '../../core/notas/armadura'

/** Pasos de semitono que aplican los botones y el campo numérico. */
const PASO_SEMITONO = 1

/** Identificador del campo numérico, enlazado con su etiqueta. */
const ID_CAMPO_TRANSPOSICION = 'campo-transposicion'

/** Identificador de la descripción de la tonalidad resultante. */
const ID_DESCRIPCION_ARMADURA = 'descripcion-armadura'

/** Texto de un desplazamiento entero válido (admite el signo negativo). */
const PATRON_ENTERO = /^-?\d+$/

interface PropsSelectorTransposicion {
  /** Semitonos de transporte aplicados a la partitura. */
  transposicion: number
  /** Armadura de la partitura ya transportada. */
  armaduraFifths: number
  /** Verdadero si hay una partitura cargada. */
  hayPartitura: boolean
  /** Aplica un nuevo desplazamiento de transporte. */
  alCambiarTransposicion: (semitonos: number) => void
  /** Transporta a la armadura con menos alteraciones. */
  alSimplificarArmadura: () => void
}

/**
 * Control de transporte de la partitura (RF-11).
 *
 * Se ofrece un *spin* (botones −/+, campo numérico y rango de ±6 semitonos) para
 * cambiar de tono manualmente y un botón «Simplificar» que busca la armadura con
 * menos alteraciones. El campo numérico mantiene el comportamiento nativo de
 * *spinbutton*, mientras que los botones grandes garantizan un uso cómodo con el
 * dedo en tablets Android.
 *
 * @param props Estado del transporte y manejadores de cambio.
 */
export function SelectorTransposicion(props: PropsSelectorTransposicion) {
  const [textoTransposicion, setTextoTransposicion] = useState(String(props.transposicion))
  const descripcion = describirArmadura(props.armaduraFifths)
  const yaEsLaMasSimple = props.armaduraFifths === 0

  // Mantiene el texto del campo sincronizado con el valor real: si el usuario
  // escribe fuera de rango, el recorte del motor se refleja en pantalla.
  useEffect(() => {
    setTextoTransposicion(String(props.transposicion))
  }, [props.transposicion])

  /**
   * Aplica el texto escrito solo cuando ya forma un entero completo.
   * Así se puede teclear el signo «-» sin que el campo lo descarte.
   *
   * @param texto Contenido actual del campo numérico.
   */
  const escribirValor = (texto: string) => {
    setTextoTransposicion(texto)

    if (PATRON_ENTERO.test(texto)) {
      props.alCambiarTransposicion(Number.parseInt(texto, BASE_NUMERICA))
    }
  }

  return (
    <div role="group" aria-label="Transporte de tonalidad" className="flex items-center gap-1">
      <label htmlFor={ID_CAMPO_TRANSPOSICION} className="text-sm">
        Tono
      </label>

      <button
        type="button"
        className="btn-tactil"
        onClick={() => props.alCambiarTransposicion(props.transposicion - PASO_SEMITONO)}
        disabled={!props.hayPartitura || props.transposicion <= -LIMITE_SEMITONOS_TRANSPORTE}
        aria-label="Bajar un semitono"
        title="Bajar un semitono"
      >
        −
      </button>

      <input
        id={ID_CAMPO_TRANSPOSICION}
        type="number"
        min={-LIMITE_SEMITONOS_TRANSPORTE}
        max={LIMITE_SEMITONOS_TRANSPORTE}
        step={PASO_SEMITONO}
        value={textoTransposicion}
        disabled={!props.hayPartitura}
        onChange={(evento) => escribirValor(evento.target.value)}
        onBlur={() => setTextoTransposicion(String(props.transposicion))}
        aria-label="Semitonos de transposición"
        aria-describedby={ID_DESCRIPCION_ARMADURA}
        className="numeros-tabulares min-h-11 w-16 rounded-md bg-fondo px-2 text-center text-sm text-slate-200 ring-1 ring-white/15"
      />

      <button
        type="button"
        className="btn-tactil"
        onClick={() => props.alCambiarTransposicion(props.transposicion + PASO_SEMITONO)}
        disabled={!props.hayPartitura || props.transposicion >= LIMITE_SEMITONOS_TRANSPORTE}
        aria-label="Subir un semitono"
        title="Subir un semitono"
      >
        +
      </button>

      <span
        id={ID_DESCRIPCION_ARMADURA}
        aria-live="polite"
        className="min-w-24 text-xs text-slate-400"
      >
        {props.hayPartitura ? descripcion : 'Sin partitura'}
      </span>

      <button
        type="button"
        className="btn-tactil"
        onClick={props.alSimplificarArmadura}
        disabled={!props.hayPartitura || yaEsLaMasSimple}
        title="Transportar a la armadura con menos alteraciones"
      >
        Simplificar
      </button>
    </div>
  )
}
