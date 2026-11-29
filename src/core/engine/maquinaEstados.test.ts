import { describe, expect, it } from 'vitest'
import { MaquinaEstadosPractica } from './maquinaEstados'

describe('MaquinaEstadosPractica', () => {
  it('comienza en reposo', () => {
    expect(new MaquinaEstadosPractica().obtenerEstado()).toBe('reposo')
  })

  it('permite iniciar el modo espera', () => {
    const maquina = new MaquinaEstadosPractica()
    maquina.transicionar('espera')

    expect(maquina.obtenerEstado()).toBe('espera')
  })

  it('permite cambiar de espera a continuo', () => {
    const maquina = new MaquinaEstadosPractica()
    maquina.transicionar('espera')
    maquina.transicionar('continuo')

    expect(maquina.obtenerEstado()).toBe('continuo')
  })

  it('no permite saltar de continuo a preview directamente', () => {
    const maquina = new MaquinaEstadosPractica()
    maquina.transicionar('continuo')

    expect(() => maquina.transicionar('preview')).toThrow('no permitida')
  })

  it('no lanza error al transicionar al estado actual', () => {
    const maquina = new MaquinaEstadosPractica()
    maquina.transicionar('espera')

    expect(() => maquina.transicionar('espera')).not.toThrow()
  })
})
