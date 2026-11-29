import { describe, expect, it } from 'vitest'
import { normalizarMensajeMidi } from './servicioMidi'

describe('normalizarMensajeMidi', () => {
  it('normaliza un Note On con velocidad positiva como pulsación', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0x90, 60, 100]))).toEqual({
      numeroNota: 60,
      velocidad: 100,
      canal: 0,
      esPulsacion: true,
    })
  })

  it('extrae el canal del byte de estado', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0x91, 64, 100]))?.canal).toBe(1)
  })

  it('normaliza un Note On con velocidad 0 como liberación', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0x90, 60, 0]))?.esPulsacion).toBe(false)
  })

  it('normaliza un Note Off como liberación', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0x80, 60, 0]))?.esPulsacion).toBe(false)
  })

  it('descarta active sensing y clock', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0xfe, 0, 0]))).toBeUndefined()
    expect(normalizarMensajeMidi(new Uint8Array([0xf8, 0, 0]))).toBeUndefined()
  })

  it('descarta mensajes demasiado cortos', () => {
    expect(normalizarMensajeMidi(new Uint8Array([0x90, 60]))).toBeUndefined()
  })
})
