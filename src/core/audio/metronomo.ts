import {
  ANTICIPACION_SCHEDULER_SEGUNDOS,
  BPM_DEFECTO,
  DURACION_CLICK_SEGUNDOS,
  FRECUENCIA_CLICK_ACENTO_HZ,
  FRECUENCIA_CLICK_DEBIL_HZ,
  GANANCIA_CLICK_ACENTO,
  GANANCIA_CLICK_DEBIL,
  GANANCIA_MINIMA_CLICK,
  INTERVALO_SCHEDULER_METRONOMO_MS,
  PULSOS_POR_COMPAS_DEFECTO,
  SEGUNDOS_POR_MINUTO,
  SUBDIVISION_METRONOMO_DEFECTO,
} from '../constantes'
import type { PulsoMetronomo, SubdivisionMetronomo } from '../tipos'

/** Milisegundos por segundo, para convertir el intervalo del programador. */
const MILISEGUNDOS_POR_SEGUNDO = 1000

/** Índice de la primera subdivisión de la secuencia (acento inicial). */
const INDICE_INICIAL_SUBDIVISION = 0

/** Forma de onda del click del metrónomo. */
const FORMA_ONDA_CLICK: OscillatorType = 'square'

/**
 * Calcula los segundos que separan dos subdivisiones consecutivas del metrónomo.
 *
 * @param bpm Pulsaciones por minuto.
 * @param subdivision Subdivisiones por pulso (1 negra, 2 corcheas, 3 tresillos, 4 semicorcheas).
 * @returns Duración en segundos de cada subdivisión.
 */
export function segundosPorSubdivision(bpm: number, subdivision: SubdivisionMetronomo): number {
  return SEGUNDOS_POR_MINUTO / bpm / subdivision
}

/**
 * Describe el pulso correspondiente a una subdivisión concreta de la secuencia.
 *
 * Función pura (sin dependencias de Web Audio) para poder probar el patrón de
 * acentos y la posición de cada subdivisión dentro del compás.
 *
 * @param indiceSubdivision Índice global de la subdivisión dentro de la secuencia.
 * @param subdivision Subdivisiones por pulso configuradas.
 * @param pulsosPorCompas Pulsos principales por compás (numerador del compás).
 * @returns Detalle del pulso para el indicador visual y para elegir el click.
 */
export function describirPulso(
  indiceSubdivision: number,
  subdivision: SubdivisionMetronomo,
  pulsosPorCompas: number,
): PulsoMetronomo {
  const subdivisionesPorCompas = pulsosPorCompas * subdivision
  const posicionEnCompas = indiceSubdivision % subdivisionesPorCompas

  return {
    pulsoEnCompas: Math.floor(posicionEnCompas / subdivision),
    esSubdivisionIntermedia: posicionEnCompas % subdivision !== 0,
    esAcento: posicionEnCompas === INDICE_INICIAL_SUBDIVISION,
  }
}

/**
 * Metrónomo visual y sonoro con subdivisiones (RF-08).
 *
 * Sintetiza los clicks con osciladores nativos de Web Audio y usa el patrón
 * *lookahead scheduler*: un temporizador ligero programa cada click un instante
 * por delante sobre el reloj del `AudioContext`, evitando la deriva rítmica.
 * Cada click programado se notifica además a los oyentes para el indicador visual
 * (el aviso llega ~100 ms antes que el sonido, un adelanto imperceptible en UI).
 */
export class Metronomo {
  private contexto: AudioContext | null = null
  private intervalo: number | null = null
  private bpm: number = BPM_DEFECTO
  private subdivision: SubdivisionMetronomo = SUBDIVISION_METRONOMO_DEFECTO
  private pulsosPorCompas: number = PULSOS_POR_COMPAS_DEFECTO
  private indiceProximaSubdivision: number = INDICE_INICIAL_SUBDIVISION
  private tiempoProximoClick: number = INDICE_INICIAL_SUBDIVISION
  private activo: boolean = false
  private oyentes: Set<(pulso: PulsoMetronomo) => void> = new Set()

  /**
   * Crea (o reanuda) el AudioContext. Debe llamarse desde un gesto del usuario.
   */
  async iniciarContexto(): Promise<void> {
    if (!this.contexto) {
      this.contexto = new AudioContext()
    }

    if (this.contexto.state === 'suspended') {
      await this.contexto.resume()
    }
  }

  /**
   * Establece el tempo del metrónomo en pulsaciones por minuto.
   */
  establecerBpm(bpm: number): void {
    this.bpm = bpm
  }

  /**
   * Establece las subdivisiones por pulso.
   */
  establecerSubdivision(subdivision: SubdivisionMetronomo): void {
    this.subdivision = subdivision
  }

  /**
   * Establece los pulsos principales por compás (numerador del compás).
   */
  establecerPulsosPorCompas(pulsos: number): void {
    this.pulsosPorCompas = pulsos
  }

  /**
   * Indica si la secuencia de clicks está activa.
   */
  estaActivo(): boolean {
    return this.activo
  }

  /**
   * Suscribe un oyente a los pulsos y devuelve la función para cancelar la suscripción.
   */
  alPulso(oyente: (pulso: PulsoMetronomo) => void): () => void {
    this.oyentes.add(oyente)
    return () => {
      this.oyentes.delete(oyente)
    }
  }

  /**
   * Arranca la secuencia de clicks. Requiere haber llamado antes a `iniciarContexto()`.
   */
  arrancar(): void {
    if (this.activo || !this.contexto) {
      return
    }

    this.activo = true
    this.indiceProximaSubdivision = INDICE_INICIAL_SUBDIVISION
    this.tiempoProximoClick = this.contexto.currentTime + ANTICIPACION_SCHEDULER_SEGUNDOS

    this.intervalo = window.setInterval(
      () => this.programarPendientes(),
      INTERVALO_SCHEDULER_METRONOMO_MS,
    )
  }

  /**
   * Detiene la secuencia y limpia el temporizador del programador.
   */
  detener(): void {
    this.activo = false

    if (this.intervalo !== null) {
      window.clearInterval(this.intervalo)
      this.intervalo = null
    }
  }

  /**
   * Programa todos los clicks cuyo instante cae dentro de la ventana de
   * anticipación (lookahead), avanzando el reloj de la secuencia.
   */
  private programarPendientes(): void {
    if (!this.contexto || !this.activo) {
      return
    }

    const horizonte =
      this.contexto.currentTime +
      ANTICIPACION_SCHEDULER_SEGUNDOS +
      INTERVALO_SCHEDULER_METRONOMO_MS / MILISEGUNDOS_POR_SEGUNDO

    while (this.tiempoProximoClick < horizonte) {
      this.programarClick(this.tiempoProximoClick, this.indiceProximaSubdivision)
      this.avanzarSecuencia()
    }
  }

  /**
   * Avanza la secuencia a la siguiente subdivisión.
   */
  private avanzarSecuencia(): void {
    this.indiceProximaSubdivision += 1
    this.tiempoProximoClick += segundosPorSubdivision(this.bpm, this.subdivision)
  }

  /**
   * Sintetiza un click (oscilador + envolvente) en el instante indicado y
   * notifica el pulso a los oyentes visuales.
   *
   * @param tiempo Instante (en el reloj del AudioContext) en el que debe sonar.
   * @param indiceSubdivision Índice global de la subdivisión a programar.
   */
  private programarClick(tiempo: number, indiceSubdivision: number): void {
    if (!this.contexto) {
      return
    }

    const pulso = describirPulso(indiceSubdivision, this.subdivision, this.pulsosPorCompas)
    const frecuencia = pulso.esAcento ? FRECUENCIA_CLICK_ACENTO_HZ : FRECUENCIA_CLICK_DEBIL_HZ
    const gananciaPico = pulso.esAcento ? GANANCIA_CLICK_ACENTO : GANANCIA_CLICK_DEBIL

    const oscilador = this.contexto.createOscillator()
    const ganancia = this.contexto.createGain()

    oscilador.type = FORMA_ONDA_CLICK
    oscilador.frequency.value = frecuencia

    // Envolvente con ataque inmediato y caída exponencial para evitar el "pop".
    ganancia.gain.setValueAtTime(gananciaPico, tiempo)
    ganancia.gain.exponentialRampToValueAtTime(GANANCIA_MINIMA_CLICK, tiempo + DURACION_CLICK_SEGUNDOS)

    oscilador.connect(ganancia)
    ganancia.connect(this.contexto.destination)

    oscilador.start(tiempo)
    oscilador.stop(tiempo + DURACION_CLICK_SEGUNDOS)

    this.notificarPulso(pulso)
  }

  /**
   * Notifica el pulso a todos los oyentes (indicador visual).
   */
  private notificarPulso(pulso: PulsoMetronomo): void {
    for (const oyente of this.oyentes) {
      oyente(pulso)
    }
  }
}
