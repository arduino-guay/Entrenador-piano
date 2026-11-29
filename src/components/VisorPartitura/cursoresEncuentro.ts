import { CursorType } from 'opensheetmusicdisplay'
import type { Cursor, OpenSheetMusicDisplay } from 'opensheetmusicdisplay'
import type { EventoMusical } from '../../core/tipos'

/** Cantidad por defecto de cursores auxiliares de encuentro bimanual (RF-03.2). */
const CANTIDAD_CURSORES_POR_DEFECTO = 3

/** Índice del cursor principal dentro del array de cursores de OSMD. */
const INDICE_CURSOR_PRINCIPAL = 0

/** Color del cursor principal de práctica (ancho, resaltando las notas actuales). */
const COLOR_CURSOR_PRINCIPAL = '#22C55E'

/** Color de los cursores de encuentro bimanual. */
const COLOR_ENCUENTRO = '#8B5CF6'

/** Opacidad común de todos los cursores (principal y de encuentro). */
const ALPHA_CURSOR = 0.3

/**
 * Gestiona una ventana fija de cursores auxiliares de OSMD que señalan los
 * próximos puntos de encuentro bimanuales por delante de la posición actual.
 *
 * La detección de simultaneidad (RF-03.1) ya está resuelta en la línea de
 * tiempo (`esSincroniaBimanual`); aquí solo se posicionan los cursores con la
 * API oficial de OSMD (`reset()`, `next()`, `show()`, `hide()`), reciclando cada
 * cursor al siguiente encuentro pendiente dentro de la ventana (RF-03.2).
 */
export class GestorCursoresEncuentro {
  private readonly osmd: OpenSheetMusicDisplay
  private readonly cantidadCursores: number

  /**
   * @param osmd Instancia de OpenSheetMusicDisplay.
   * @param cantidadCursores Número de cursores auxiliares de la ventana (por defecto 3).
   */
  constructor(osmd: OpenSheetMusicDisplay, cantidadCursores = CANTIDAD_CURSORES_POR_DEFECTO) {
    this.osmd = osmd
    this.cantidadCursores = cantidadCursores
  }

  /**
   * Configura las opciones de los cursores de OSMD: uno principal y N auxiliares.
   * Debe llamarse antes de `enableOrDisableCursors(true)`.
   */
  configurarCursores(): void {
    const opciones = [
      {
        type: CursorType.Standard,
        color: COLOR_CURSOR_PRINCIPAL,
        alpha: ALPHA_CURSOR,
        follow: false,
      },
      ...Array.from({ length: this.cantidadCursores }, () => ({
        type: CursorType.Standard,
        color: COLOR_ENCUENTRO,
        alpha: ALPHA_CURSOR,
        follow: false,
      })),
    ]

    this.osmd.cursorsOptions = opciones
  }

  /**
   * Posiciona los N cursores auxiliares en los próximos encuentros por delante
   * del evento actual, reciclando los que quedaron atrás y ocultando los sobrantes.
   */
  actualizar(indiceEventoActual: number, timeline: EventoMusical[]): void {
    const indicesProximos = timeline
      .map((evento, indice) => ({ evento, indice }))
      .filter(({ evento, indice }) => evento.esSincroniaBimanual && indice > indiceEventoActual)
      .slice(0, this.cantidadCursores)
      .map(({ indice }) => indice)

    for (let posicion = 0; posicion < this.cantidadCursores; posicion++) {
      const cursor = this.osmd.cursors[INDICE_CURSOR_PRINCIPAL + 1 + posicion]
      if (!cursor) {
        continue
      }

      const indiceObjetivo = indicesProximos[posicion]
      if (indiceObjetivo !== undefined) {
        this.posicionar(cursor, indiceObjetivo)
      } else {
        cursor.hide()
      }
    }
  }

  /**
   * Oculta todos los cursores auxiliares de encuentro (p. ej. durante la previsualización).
   */
  ocultar(): void {
    for (let posicion = 0; posicion < this.cantidadCursores; posicion++) {
      this.osmd.cursors[INDICE_CURSOR_PRINCIPAL + 1 + posicion]?.hide()
    }
  }

  /**
   * Mueve un cursor auxiliar al evento indicado y lo muestra.
   * Usa el mismo mecanismo que el cursor principal: avanzar desde el inicio.
   */
  private posicionar(cursor: Cursor, indiceEvento: number): void {
    cursor.reset()
    for (let indice = 0; indice < indiceEvento; indice++) {
      cursor.next()
    }
    cursor.show()
  }
}
