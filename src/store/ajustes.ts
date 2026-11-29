import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  BPM_DEFECTO,
  MARGEN_SIMULTANEIDAD_DEFECTO_MS,
  VENTANA_TOLERANCIA_DEFECTO_MS,
} from '../core/constantes'
import type { Mano } from '../core/tipos'

/** Clave usada en localStorage para persistir los ajustes. */
export const CLAVE_ALMACENAMIENTO_AJUSTES = 'entrenador-piano-ajustes'

/** Ajustes de práctica que se guardan localmente. */
export interface AjustesPractica {
  /** Pulsaciones por minuto configuradas. */
  bpm: number
  /** Manos que se practican. */
  seleccionManos: Mano
  /** Ventana de tolerancia temporal en milisegundos (modo continuo). */
  ventanaToleranciaMs: number
  /** Margen temporal en milisegundos para considerar simultáneas las notas de un acorde (RF-05.5). */
  margenSimultaneidadMs: number
}

/** Almacén de ajustes con sus acciones de actualización. */
export interface AlmacenAjustes extends AjustesPractica {
  establecerBpm(bpm: number): void
  establecerSeleccionManos(manos: Mano): void
  establecerVentanaTolerancia(ms: number): void
  establecerMargenSimultaneidad(ms: number): void
  reiniciarAjustes(): void
}

/** Valores iniciales de los ajustes. */
const AJUSTES_INICIALES: AjustesPractica = {
  bpm: BPM_DEFECTO,
  seleccionManos: 'ambas',
  ventanaToleranciaMs: VENTANA_TOLERANCIA_DEFECTO_MS,
  margenSimultaneidadMs: MARGEN_SIMULTANEIDAD_DEFECTO_MS,
}

/**
 * Almacén global de ajustes de práctica, persistido en localStorage.
 */
export const usarAlmacenAjustes = create<AlmacenAjustes>()(
  persist(
    (set) => ({
      ...AJUSTES_INICIALES,
      establecerBpm: (bpm) => set({ bpm }),
      establecerSeleccionManos: (seleccionManos) => set({ seleccionManos }),
      establecerVentanaTolerancia: (ventanaToleranciaMs) => set({ ventanaToleranciaMs }),
      establecerMargenSimultaneidad: (margenSimultaneidadMs) => set({ margenSimultaneidadMs }),
      reiniciarAjustes: () => set(AJUSTES_INICIALES),
    }),
    { name: CLAVE_ALMACENAMIENTO_AJUSTES },
  ),
)
