import { crearEstadoEvento, esNotaRequerida, estaCompleto } from './evaluadorMidi'
import type { EstadoEvento } from './evaluadorMidi'
import { MaquinaEstadosPractica } from './maquinaEstados'
import type { EstadoPractica } from './maquinaEstados'
import { MARGEN_SIMULTANEIDAD_DEFECTO_MS } from '../constantes'
import { numeroMidiDesdeNota } from '../notas/nota'
import type { EventoMusical, Mano, NotaMusical } from '../tipos'

/** Índice del primer evento del timeline. */
const INDICE_PRIMER_EVENTO = 0

/**
 * Controlador de la práctica en modo espera.
 *
 * Coordina la línea de tiempo, el evaluador MIDI y la selección de manos.
 * Un evento solo se completa cuando todas sus notas requeridas están pulsadas
 * a la vez, dentro del margen de simultaneidad configurado (RF-05.5).
 */
export class ControladorPractica {
  private readonly eventos: EventoMusical[]
  private readonly maquinaEstados = new MaquinaEstadosPractica()
  private seleccionManos: Mano = 'ambas'
  private indiceEventoActual = INDICE_PRIMER_EVENTO
  private estadoEvento?: EstadoEvento
  private teclasPulsadas = new Set<number>()
  private momentosPulsacion = new Map<number, number>()
  private margenSimultaneidadMs: number

  /**
   * @param eventos Eventos musicales ordenados por instante de inicio.
   * @param margenSimultaneidadMs Margen (ms) para considerar simultáneas las notas de un acorde.
   */
  constructor(eventos: EventoMusical[], margenSimultaneidadMs = MARGEN_SIMULTANEIDAD_DEFECTO_MS) {
    this.eventos = eventos
    this.margenSimultaneidadMs = margenSimultaneidadMs
  }

  /**
   * Actualiza el margen de simultaneidad en milisegundos (RF-05.5).
   */
  establecerMargenSimultaneidad(ms: number): void {
    this.margenSimultaneidadMs = ms
  }

  /**
   * Establece las manos que se practican y recalcula el evento actual.
   */
  establecerSeleccionManos(manos: Mano): void {
    this.seleccionManos = manos
    this.limpiarPulsaciones()
    this.recalcularEstadoEvento()
  }

  /**
   * Inicia el modo espera desde el primer evento.
   */
  iniciarModoEspera(): void {
    this.maquinaEstados.transicionar('espera')
    this.indiceEventoActual = INDICE_PRIMER_EVENTO
    this.limpiarPulsaciones()
    this.estadoEvento = this.crearEstadoDelEventoActual()
    this.avanzarSiEventoVacio()
  }

  /**
   * Registra la pulsación de una tecla; si se completan todas las notas a la vez,
   * avanza al siguiente evento.
   */
  registrarPulsacion(numeroNota: number): void {
    if (this.maquinaEstados.obtenerEstado() !== 'espera' || !this.estadoEvento) {
      return
    }

    this.teclasPulsadas.add(numeroNota)
    this.momentosPulsacion.set(numeroNota, Date.now())

    if (this.eventoCompletado()) {
      this.avanzar()
      this.avanzarSiEventoVacio()
    }
  }

  /**
   * Registra la liberación de una tecla, reflejando el estado físico real.
   */
  registrarSoltada(numeroNota: number): void {
    this.teclasPulsadas.delete(numeroNota)
    this.momentosPulsacion.delete(numeroNota)
  }

  /**
   * Devuelve el estado actual de la práctica.
   */
  obtenerEstado(): EstadoPractica {
    return this.maquinaEstados.obtenerEstado()
  }

  /**
   * Devuelve el evento musical actual.
   */
  obtenerEventoActual(): EventoMusical | undefined {
    return this.eventos[this.indiceEventoActual]
  }

  /**
   * Devuelve las notas requeridas que aún no están pulsadas.
   */
  obtenerNotasPendientes(): NotaMusical[] {
    if (!this.estadoEvento) {
      return []
    }

    return this.estadoEvento.notasRequeridas.filter(
      (nota) => !this.teclasPulsadas.has(numeroMidiDesdeNota(nota)),
    )
  }

  /**
   * Devuelve las notas requeridas que están actualmente pulsadas.
   */
  obtenerNotasAcertadas(): NotaMusical[] {
    if (!this.estadoEvento) {
      return []
    }

    return this.estadoEvento.notasRequeridas.filter((nota) =>
      this.teclasPulsadas.has(numeroMidiDesdeNota(nota)),
    )
  }

  /**
   * Devuelve los números MIDI pulsados que no corresponden al evento actual.
   */
  obtenerNotasErroneas(): number[] {
    const estado = this.estadoEvento
    if (!estado) {
      return []
    }

    return Array.from(this.teclasPulsadas).filter((midi) => !esNotaRequerida(estado, midi))
  }

  /**
   * Devuelve el índice del evento actual dentro de la línea de tiempo.
   */
  obtenerIndiceEventoActual(): number {
    return this.indiceEventoActual
  }

  /**
   * Detiene la práctica y vuelve al estado de reposo.
   */
  detener(): void {
    this.maquinaEstados.transicionar('reposo')
    this.indiceEventoActual = INDICE_PRIMER_EVENTO
    this.estadoEvento = undefined
    this.limpiarPulsaciones()
  }

  /**
   * Comprueba si el evento está completo y todas las teclas se pulsaron dentro del margen.
   */
  private eventoCompletado(): boolean {
    if (!this.estadoEvento) {
      return false
    }

    return estaCompleto(this.estadoEvento, this.teclasPulsadas) && this.estaDentroDelMargen()
  }

  /**
   * Comprueba que la primera y la última tecla pulsada estén dentro del margen de simultaneidad.
   */
  private estaDentroDelMargen(): boolean {
    const momentos = Array.from(this.teclasPulsadas).map(
      (midi) => this.momentosPulsacion.get(midi) ?? 0,
    )

    if (momentos.length === 0) {
      return false
    }

    const minimo = Math.min(...momentos)
    const maximo = Math.max(...momentos)
    return maximo - minimo <= this.margenSimultaneidadMs
  }

  /**
   * Limpia el estado de teclas pulsadas.
   */
  private limpiarPulsaciones(): void {
    this.teclasPulsadas.clear()
    this.momentosPulsacion.clear()
  }

  /**
   * Avanza al siguiente evento; al terminar la partitura vuelve a reposo.
   */
  private avanzar(): void {
    this.indiceEventoActual += 1

    if (this.indiceEventoActual >= this.eventos.length) {
      this.estadoEvento = undefined
      this.maquinaEstados.transicionar('reposo')
      this.limpiarPulsaciones()
      return
    }

    this.limpiarPulsaciones()
    this.estadoEvento = this.crearEstadoDelEventoActual()
  }

  /**
   * Salta automáticamente los eventos que no requieren notas para la mano seleccionada.
   */
  private avanzarSiEventoVacio(): void {
    while (this.estadoEvento && estaCompleto(this.estadoEvento, this.teclasPulsadas)) {
      this.avanzar()
    }
  }

  /**
   * Recalcula el estado del evento actual tras un cambio de selección de manos.
   */
  private recalcularEstadoEvento(): void {
    if (this.maquinaEstados.obtenerEstado() !== 'espera') {
      return
    }

    this.estadoEvento = this.crearEstadoDelEventoActual()
    this.avanzarSiEventoVacio()
  }

  /**
   * Crea el estado de evaluación del evento actual.
   */
  private crearEstadoDelEventoActual(): EstadoEvento | undefined {
    const evento = this.obtenerEventoActual()
    if (!evento) {
      return undefined
    }

    return crearEstadoEvento(evento, this.seleccionManos)
  }
}
