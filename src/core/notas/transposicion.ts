import type { EventoMusical, NotaMusical } from '../tipos'
import { escribirAlturaEnArmadura, transportarArmadura } from './armadura'
import { numeroMidiDesdeNota } from './nota'

/**
 * Transporte de notas y eventos al tono objetivo (RF-11).
 *
 * El visor (OpenSheetMusicDisplay) resuelve el transporte del dibujo con su
 * propia API; aquí se transporta el modelo musical que consume el motor de
 * práctica. Como el desplazamiento es el mismo en ambos lados y las alturas se
 * reescriben dentro de la armadura resultante, el evaluador, el teclado virtual
 * y la previsualización piden exactamente las notas que el alumno lee.
 */

/**
 * Transporta una nota un número de semitonos y la escribe dentro de la armadura
 * resultante.
 *
 * El número MIDI transportado es independiente de la grafía elegida: la octava
 * y la alteración devueltas representan siempre ese mismo número MIDI, de modo
 * que la evaluación no depende de la elección enharmónica.
 *
 * @param nota Nota original.
 * @param semitonos Desplazamiento en semitonos (positivo hacia arriba).
 * @param armaduraOrigen Armadura original en quintas (sostenidos positivos).
 * @returns Nota transportada, preservando la mano asociada.
 */
export function transponerNota(
  nota: NotaMusical,
  semitonos: number,
  armaduraOrigen: number,
): NotaMusical {
  if (semitonos === 0) {
    return nota
  }

  const armaduraObjetivo = transportarArmadura(armaduraOrigen, semitonos)
  const escrita = escribirAlturaEnArmadura(numeroMidiDesdeNota(nota) + semitonos, armaduraObjetivo)

  return {
    paso: escrita.paso,
    alteracion: escrita.alteracion,
    octava: escrita.octava,
    mano: nota.mano,
  }
}

/**
 * Transporta todas las notas de una línea de tiempo sin alterar su estructura.
 *
 * Los instantes, los compases y la detección bimanual se conservan: solo cambia
 * la altura de cada nota. Sin desplazamiento se devuelve la misma referencia
 * para no pagar una copia innecesaria.
 *
 * @param eventos Eventos musicales ordenados por instante de inicio.
 * @param semitonos Desplazamiento en semitonos (positivo hacia arriba).
 * @param armaduraOrigen Armadura original en quintas.
 * @returns Eventos con las notas transportadas.
 */
export function transponerEventos(
  eventos: EventoMusical[],
  semitonos: number,
  armaduraOrigen: number,
): EventoMusical[] {
  if (semitonos === 0) {
    return eventos
  }

  return eventos.map((evento) => ({
    ...evento,
    notas: evento.notas.map((nota) => transponerNota(nota, semitonos, armaduraOrigen)),
  }))
}
