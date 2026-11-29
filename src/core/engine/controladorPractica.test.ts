import { describe, expect, it } from 'vitest'
import { ControladorPractica } from './controladorPractica'
import type { EventoMusical } from '../tipos'

/** Timeline de prueba: evento bimanual seguido de un evento de mano derecha. */
const TIMELINE: EventoMusical[] = [
  {
    instante: { pulsos: 0, divisiones: 0 },
    notas: [
      { paso: 'C', alteracion: 0, octava: 4, mano: 'derecha' },   // MIDI 60
      { paso: 'C', alteracion: 0, octava: 3, mano: 'izquierda' }, // MIDI 48
    ],
    manos: ['derecha', 'izquierda'],
    esSincroniaBimanual: true,
    compas: 1,
  },
  {
    instante: { pulsos: 1, divisiones: 0 },
    notas: [{ paso: 'D', alteracion: 0, octava: 4, mano: 'derecha' }], // MIDI 62
    manos: ['derecha'],
    esSincroniaBimanual: false,
    compas: 1,
  },
]

describe('ControladorPractica (modo espera)', () => {
  it('completa el primer evento al pulsar ambas notas a la vez', () => {
    const controlador = new ControladorPractica(TIMELINE)
    controlador.iniciarModoEspera()

    expect(controlador.obtenerEstado()).toBe('espera')
    expect(controlador.obtenerNotasPendientes()).toHaveLength(2)

    controlador.registrarPulsacion(60)
    controlador.registrarPulsacion(48)

    expect(controlador.obtenerEventoActual()?.notas[0].paso).toBe('D')
    expect(controlador.obtenerNotasPendientes()).toHaveLength(1)
  })

  it('no avanza si las notas no se mantienen pulsadas a la vez', () => {
    const controlador = new ControladorPractica(TIMELINE)
    controlador.iniciarModoEspera()

    controlador.registrarPulsacion(60)
    controlador.registrarSoltada(60)
    controlador.registrarPulsacion(48)

    expect(controlador.obtenerEventoActual()?.notas[0].paso).toBe('C')
  })

  it('registra como errónea una tecla que no corresponde al evento', () => {
    const controlador = new ControladorPractica(TIMELINE)
    controlador.iniciarModoEspera()

    controlador.registrarPulsacion(61)

    expect(controlador.obtenerNotasErroneas()).toEqual([61])
  })

  it('vuelve a reposo al completar la partitura', () => {
    const controlador = new ControladorPractica(TIMELINE)
    controlador.iniciarModoEspera()

    controlador.registrarPulsacion(60)
    controlador.registrarPulsacion(48)
    controlador.registrarPulsacion(62)

    expect(controlador.obtenerEstado()).toBe('reposo')
  })

  it('respeta la selección de manos (solo derecha)', () => {
    const controlador = new ControladorPractica(TIMELINE)
    controlador.establecerSeleccionManos('derecha')
    controlador.iniciarModoEspera()

    expect(controlador.obtenerNotasPendientes()).toHaveLength(1)
    expect(controlador.obtenerNotasPendientes()[0].mano).toBe('derecha')
  })
})
