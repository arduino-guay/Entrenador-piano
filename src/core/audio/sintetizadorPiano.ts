import { Soundfont } from 'smplr'
import type { Smplr, StopFn } from 'smplr'

/** Nombre del instrumento SoundFont de piano. */
const NOMBRE_INSTRUMENTO = 'acoustic_grand_piano'

/** Velocidad MIDI por defecto (0-127). */
const VELOCIDAD_DEFECTO = 100

/** Volumen del instrumento (escala MIDI 0-127). */
const VOLUMEN_DEFECTO = 80

/**
 * Reproductor de piano basado en smplr (muestras SoundFont).
 *
 * Carga un instrumento de piano acústico y permite tocar y soltar notas por
 * su número MIDI. Cada pulsación guarda la función de parada devuelta por
 * `start()` para poder detener únicamente las voces de esa nota.
 */
export class SintetizadorPiano {
  private instrumento?: Smplr

  /** Funciones de parada de las notas actualmente sonando, por número MIDI. */
  private detenciones = new Map<number, StopFn>()

  /**
   * Crea el contexto de audio, reanuda el AudioContext y carga el instrumento.
   * Debe llamarse desde un gesto del usuario (clic/toque).
   */
  async iniciar(): Promise<void> {
    if (this.instrumento) {
      return
    }

    const contexto = new AudioContext()
    await contexto.resume()

    this.instrumento = Soundfont(contexto, {
      instrument: NOMBRE_INSTRUMENTO,
      volume: VOLUMEN_DEFECTO,
    })

    await this.instrumento.ready
  }

  /**
   * Toca una nota a partir de su número MIDI.
   */
  tocarNota(numeroMidi: number): void {
    if (!this.instrumento) {
      return
    }

    const detener = this.instrumento.start({ note: numeroMidi, velocity: VELOCIDAD_DEFECTO })
    this.detenciones.set(numeroMidi, detener)
  }

  /**
   * Suelta una nota a partir de su número MIDI.
   */
  soltarNota(numeroMidi: number): void {
    const detener = this.detenciones.get(numeroMidi)
    if (detener) {
      detener()
      this.detenciones.delete(numeroMidi)
    }
  }

  /**
   * Programa una nota para que suene en un instante absoluto del AudioContext.
   */
  tocarNotaEnTiempo(numeroMidi: number, tiempoSegundos: number): void {
    if (!this.instrumento) {
      return
    }

    this.instrumento.start({ note: numeroMidi, velocity: VELOCIDAD_DEFECTO, time: tiempoSegundos })
  }

  /**
   * Detiene todas las notas en curso (para la previsualización).
   */
  detenerTodo(): void {
    this.instrumento?.stop()
  }

  /**
   * Devuelve el tiempo actual del contexto de audio, en segundos.
   */
  obtenerTiempoActual(): number {
    return this.instrumento?.context.currentTime ?? 0
  }
}
