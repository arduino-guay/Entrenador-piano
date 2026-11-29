/** Estados de la práctica. */
export type EstadoPractica = 'reposo' | 'espera' | 'continuo' | 'preview'

/**
 * Transiciones permitidas desde cada estado.
 * No se permite saltar directamente entre continuo y preview: para cambiar de modo
 * de reproducción hay que pasar antes por reposo o espera.
 */
const TRANSICIONES_PERMITIDAS: Record<EstadoPractica, readonly EstadoPractica[]> = {
  reposo: ['espera', 'continuo', 'preview'],
  espera: ['reposo', 'continuo', 'preview'],
  continuo: ['reposo', 'espera'],
  preview: ['reposo', 'espera'],
}

/**
 * Máquina de estados de la práctica.
 * Centraliza el estado actual y valida las transiciones entre modos.
 */
export class MaquinaEstadosPractica {
  private estadoActual: EstadoPractica = 'reposo'

  /**
   * Devuelve el estado actual de la práctica.
   */
  obtenerEstado(): EstadoPractica {
    return this.estadoActual
  }

  /**
   * Indica si la transición al estado indicado está permitida desde el estado actual.
   */
  puedeTransicionar(hacia: EstadoPractica): boolean {
    return TRANSICIONES_PERMITIDAS[this.estadoActual].includes(hacia)
  }

  /**
   * Ejecuta la transición al estado indicado si es válida.
   * Transicionar al estado actual es una operación sin efecto.
   *
   * @throws Si la transición no está permitida.
   */
  transicionar(hacia: EstadoPractica): void {
    if (hacia === this.estadoActual) {
      return
    }

    if (!this.puedeTransicionar(hacia)) {
      throw new Error(`Transición no permitida: de "${this.estadoActual}" a "${hacia}".`)
    }

    this.estadoActual = hacia
  }
}
