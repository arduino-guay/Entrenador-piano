import { SEGUNDOS_POR_MINUTO } from '../constantes'
import { numeroMidiDesdeNota } from '../notas/nota'
import type { EventoMusical } from '../tipos'
import type { SintetizadorPiano } from './sintetizadorPiano'

/** Retardo inicial en segundos antes de programar la primera nota. */
const RETARDO_INICIO_SEGUNDOS = 0.1

/**
 * Reproductor de la partitura para previsualización sonora (RF-02.5).
 *
 * Programa todas las notas de la línea de tiempo en el reloj del `AudioContext`
 * (vía smplr), a la velocidad BPM indicada.
 */
export class ReproductorPartitura {
  private readonly sintetizador: SintetizadorPiano
  private timeline: EventoMusical[] = []

  /**
   * @param sintetizador Sintetizador de piano ya iniciado.
   */
  constructor(sintetizador: SintetizadorPiano) {
    this.sintetizador = sintetizador
  }

  /**
   * Establece la línea de tiempo a reproducir.
   */
  establecerTimeline(timeline: EventoMusical[]): void {
    this.timeline = timeline
  }

  /**
   * Programa la reproducción de toda la partitura a la velocidad indicada.
   *
   * @param bpm Pulsaciones por minuto de la previsualización.
   */
  reproducir(bpm: number): void {
    const segundosPorPulso = SEGUNDOS_POR_MINUTO / bpm
    const tiempoInicio = this.sintetizador.obtenerTiempoActual() + RETARDO_INICIO_SEGUNDOS

    for (const evento of this.timeline) {
      const onsetEnPulsos = evento.onsetEnPulsos ?? evento.instante.pulsos
      const tiempo = tiempoInicio + onsetEnPulsos * segundosPorPulso

      for (const nota of evento.notas) {
        this.sintetizador.tocarNotaEnTiempo(numeroMidiDesdeNota(nota), tiempo)
      }
    }
  }

  /**
   * Detiene la previsualización en curso.
   */
  detener(): void {
    this.sintetizador.detenerTodo()
  }
}
