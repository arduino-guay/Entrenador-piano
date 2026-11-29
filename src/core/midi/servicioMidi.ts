import {
  CODIGO_ACTIVE_SENSING,
  CODIGO_CLOCK,
  CODIGO_MENSAJE_NOTE_OFF,
  CODIGO_MENSAJE_NOTE_ON,
  INDICE_BYTE_ESTADO,
  INDICE_BYTE_NOTA,
  INDICE_BYTE_VELOCIDAD,
  LONGITUD_MENSAJE_NOTA,
  MASCARA_CANAL_MIDI,
  MASCARA_TIPO_MENSAJE_MIDI,
  VELOCIDAD_MINIMA_NOTE_ON,
} from '../constantes'
import type { MensajeMidi } from '../tipos'

/** Función que recibe una nota MIDI ya filtrada y normalizada. */
export type ManejadorNotaMidi = (nota: MensajeMidi) => void

/**
 * Filtra y normaliza un mensaje MIDI crudo a un evento de nota.
 *
 * Devuelve tanto pulsaciones (*Note On* con velocidad > 0) como liberaciones
 * (*Note Off* o *Note On* con velocidad 0), indicando el tipo con `esPulsacion`.
 * Descarta mensajes de control (*active sensing*, *clock*) y otros tipos no soportados.
 *
 * @param datos Bytes crudos del mensaje MIDI.
 * @returns Mensaje normalizado, o `undefined` si el mensaje debe ignorarse.
 */
export function normalizarMensajeMidi(datos: Uint8Array): MensajeMidi | undefined {
  if (datos.length < LONGITUD_MENSAJE_NOTA) {
    return undefined
  }

  const byteEstado = datos[INDICE_BYTE_ESTADO]

  // Descarta explícitamente los mensajes de control más comunes.
  if (byteEstado === CODIGO_ACTIVE_SENSING || byteEstado === CODIGO_CLOCK) {
    return undefined
  }

  const tipoMensaje = byteEstado & MASCARA_TIPO_MENSAJE_MIDI

  if (tipoMensaje === CODIGO_MENSAJE_NOTE_ON) {
    const velocidad = datos[INDICE_BYTE_VELOCIDAD]
    return {
      numeroNota: datos[INDICE_BYTE_NOTA],
      velocidad,
      canal: byteEstado & MASCARA_CANAL_MIDI,
      esPulsacion: velocidad >= VELOCIDAD_MINIMA_NOTE_ON,
    }
  }

  if (tipoMensaje === CODIGO_MENSAJE_NOTE_OFF) {
    return {
      numeroNota: datos[INDICE_BYTE_NOTA],
      velocidad: datos[INDICE_BYTE_VELOCIDAD],
      canal: byteEstado & MASCARA_CANAL_MIDI,
      esPulsacion: false,
    }
  }

  return undefined
}

/**
 * Servicio de acceso a la Web MIDI API.
 *
 * Enumera dispositivos de entrada, escucha sus mensajes y propaga únicamente
 * los eventos *Note On* normalizados a través de la suscripción de notas.
 */
export class ServicioMidi {
  /** Acceso MIDI obtenido tras iniciar(). */
  private acceso?: MIDIAccess

  /** Cancelaciones de las suscripciones activas. */
  private cancelaciones: Array<() => void> = []

  /**
   * Solicita acceso a los dispositivos MIDI del sistema.
   *
   * @throws Si el navegador no soporta la Web MIDI API.
   */
  async iniciar(): Promise<void> {
    if (!('requestMIDIAccess' in navigator)) {
      throw new Error('Este navegador no soporta la Web MIDI API.')
    }

    this.acceso = await navigator.requestMIDIAccess({ sysex: false })
  }

  /**
   * Devuelve los nombres de los dispositivos de entrada disponibles.
   */
  obtenerEntradas(): string[] {
    if (!this.acceso) {
      return []
    }

    return Array.from(this.acceso.inputs.values()).map((entrada) => entrada.name ?? 'Dispositivo sin nombre')
  }

  /**
   * Suscribe un manejador a los eventos *Note On* de todos los dispositivos de entrada.
   *
   * @param manejador Función que recibe cada nota MIDI filtrada.
   * @returns Función para cancelar la suscripción.
   */
  suscribirNotas(manejador: ManejadorNotaMidi): () => void {
    if (!this.acceso) {
      throw new Error('Debe llamarse a iniciar() antes de suscribirse.')
    }

    const limpiadores: Array<() => void> = []

    for (const entrada of Array.from(this.acceso.inputs.values())) {
      entrada.onmidimessage = (evento) => {
        this.manejarMensaje(evento, manejador)
      }
      limpiadores.push(() => {
        entrada.onmidimessage = null
      })
    }

    const cancelar = () => {
      for (const limpiar of limpiadores) {
        limpiar()
      }
    }

    this.cancelaciones.push(cancelar)
    return cancelar
  }

  /**
   * Cancela todas las suscripciones activas.
   */
  desconectar(): void {
    for (const cancelar of this.cancelaciones) {
      cancelar()
    }
    this.cancelaciones = []
  }

  /**
   * Filtra y normaliza un mensaje MIDI recibido antes de propagarlo.
   */
  private manejarMensaje(evento: MIDIMessageEvent, manejador: ManejadorNotaMidi): void {
    const datos = evento.data
    if (datos === null) {
      return
    }

    const normalizado = normalizarMensajeMidi(datos)
    if (normalizado) {
      manejador(normalizado)
    }
  }
}
