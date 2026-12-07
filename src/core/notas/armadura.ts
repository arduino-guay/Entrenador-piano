import {
  ALTERACION_BEMOL,
  ALTERACION_POR_DEFECTO,
  ALTERACION_SOSTENIDO,
  ARMADURAS_POR_CICLO_ENHARMONICO,
  CANTIDAD_NOTAS_NATURALES,
  CANTIDAD_SEMITONOS_OCTAVA,
  DESPLAZAMIENTO_OCTAVA_MIDI,
  LIMITE_SEMITONOS_TRANSPORTE,
  NOMBRES_TONICA_MAYOR,
  NOTAS_NATURALES,
  ORDEN_BEMOLES,
  ORDEN_SOSTENIDOS,
  SEMITONOS_DESDE_DO_POR_PASO,
  SEMITONOS_POR_QUINTA,
  TRANSPOSICION_INICIAL,
} from '../constantes'
import type { NombrePaso } from '../tipos'
import { claseDeAltura } from './nota'

/** Altura escrita (paso, alteración y octava) derivada de un número MIDI. */
export interface AlturaEscrita {
  /** Paso natural de la nota (C..B). */
  paso: NombrePaso
  /** Alteración en semitonos que debe escribirse junto al paso. */
  alteracion: number
  /** Octava en notación científica (C4 = Do central). */
  octava: number
}

/** Alteración que una armadura aplica a cada uno de los siete pasos naturales. */
export type AlteracionesPorPaso = Record<NombrePaso, number>

/**
 * Reduce una armadura a su enharmónico con menos alteraciones.
 *
 * Doce quintas equivalen a siete octavas, así que la misma clase de altura puede
 * escribirse de varias formas (por ejemplo, 7 sostenidos = 5 bemoles). Se elige
 * el representante de menor valor absoluto y, en caso de empate, se conserva la
 * armadura recibida (6 sostenidos y 6 bemoles tienen el mismo coste).
 *
 * @param fifths Número de sostenidos (positivo) o bemoles (negativo).
 * @returns Armadura equivalente con el menor número de alteraciones.
 */
export function normalizarArmadura(fifths: number): number {
  const ciclosBase = Math.trunc(fifths / ARMADURAS_POR_CICLO_ENHARMONICO)
  let mejor = fifths - ciclosBase * ARMADURAS_POR_CICLO_ENHARMONICO

  for (const ciclo of [ciclosBase - 1, ciclosBase + 1]) {
    const candidato = fifths - ciclo * ARMADURAS_POR_CICLO_ENHARMONICO
    if (Math.abs(candidato) < Math.abs(mejor)) {
      mejor = candidato
    }
  }

  return mejor
}

/**
 * Calcula la armadura resultante de transportar la indicada.
 *
 * @param fifths Armadura original.
 * @param semitonos Desplazamiento en semitonos (positivo hacia arriba).
 * @returns Armadura equivalente más sencilla tras el transporte.
 */
export function transportarArmadura(fifths: number, semitonos: number): number {
  return normalizarArmadura(fifths + semitonos * SEMITONOS_POR_QUINTA)
}

/**
 * Busca la transposición que deja la armadura con menos alteraciones.
 *
 * Se exploran las doce clases de altura dentro del límite del control. En caso
 * de empate gana el desplazamiento de menor magnitud (y, si coincide, el
 * ascendente), para no alejar la música de su registro original sin necesidad.
 *
 * @param fifths Armadura original.
 * @returns Semitonos de transposición que simplifican la armadura.
 */
export function transposicionMasSimple(fifths: number): number {
  let mejorSemitonos = TRANSPOSICION_INICIAL
  let menorCantidad = Math.abs(normalizarArmadura(fifths))

  for (let distancia = 1; distancia <= LIMITE_SEMITONOS_TRANSPORTE; distancia++) {
    for (const semitonos of [distancia, -distancia]) {
      const cantidad = Math.abs(transportarArmadura(fifths, semitonos))
      if (cantidad < menorCantidad) {
        menorCantidad = cantidad
        mejorSemitonos = semitonos
      }
    }
  }

  return mejorSemitonos
}

/**
 * Limita un desplazamiento de transporte al rango admitido y lo redondea a semitonos.
 *
 * @param semitonos Desplazamiento solicitado por el usuario.
 * @returns Desplazamiento válido dentro de ±LIMITE_SEMITONOS_TRANSPORTE.
 */
export function limitarTransposicion(semitonos: number): number {
  if (Number.isNaN(semitonos)) {
    return TRANSPOSICION_INICIAL
  }

  const redondeado = Math.round(semitonos)
  return Math.max(-LIMITE_SEMITONOS_TRANSPORTE, Math.min(LIMITE_SEMITONOS_TRANSPORTE, redondeado))
}

/**
 * Devuelve la alteración que la armadura aplica a cada paso natural.
 *
 * Los sostenidos aparecen en el orden Fa–Do–Sol–Re–La–Mi–Si y los bemoles en el
 * orden inverso (Si–Mi–La–Re–Sol–Do–Fa).
 *
 * @param fifths Número de sostenidos (positivo) o bemoles (negativo).
 * @returns Alteración (0, +1 o -1) de cada paso natural.
 */
export function alteracionesPorPaso(fifths: number): AlteracionesPorPaso {
  const alteraciones: AlteracionesPorPaso = {
    C: ALTERACION_POR_DEFECTO,
    D: ALTERACION_POR_DEFECTO,
    E: ALTERACION_POR_DEFECTO,
    F: ALTERACION_POR_DEFECTO,
    G: ALTERACION_POR_DEFECTO,
    A: ALTERACION_POR_DEFECTO,
    B: ALTERACION_POR_DEFECTO,
  }

  const cantidad = Math.min(Math.abs(fifths), CANTIDAD_NOTAS_NATURALES)
  const signo = fifths >= 0 ? ALTERACION_SOSTENIDO : ALTERACION_BEMOL
  const orden = fifths >= 0 ? ORDEN_SOSTENIDOS : ORDEN_BEMOLES

  for (let indice = 0; indice < cantidad; indice++) {
    alteraciones[orden[indice]] = signo
  }

  return alteraciones
}

/**
 * Escribe un número MIDI como altura legible dentro de una armadura.
 *
 * Primero busca la letra que la propia armadura ya altera (escala diatónica):
 * así las notas de la tonalidad no necesitan accidentes. Si la clase de altura
 * no pertenece a la escala, elige la letra natural más cercana (un semitono) y,
 * en caso de empate, la dirección propia de la tonalidad (sostenidos en
 * tonalidades sostenidas y bemoles en tonalidades bemoles).
 *
 * @param numeroMidi Número MIDI que se quiere escribir.
 * @param fifths Armadura en la que se escribe la nota.
 * @returns Paso, alteración y octava de la nota escrita.
 */
export function escribirAlturaEnArmadura(numeroMidi: number, fifths: number): AlturaEscrita {
  const armadura = normalizarArmadura(fifths)
  const alteraciones = alteracionesPorPaso(armadura)
  const clase = claseDeAltura(numeroMidi)

  const pasoDeLaEscala = NOTAS_NATURALES.find(
    (paso) => claseDeAltura(SEMITONOS_DESDE_DO_POR_PASO[paso] + alteraciones[paso]) === clase,
  )

  if (pasoDeLaEscala !== undefined) {
    return crearAlturaEscrita(numeroMidi, pasoDeLaEscala, alteraciones[pasoDeLaEscala])
  }

  const preferencia = armadura < 0 ? ALTERACION_BEMOL : ALTERACION_SOSTENIDO
  let mejorPaso: NombrePaso = NOTAS_NATURALES[0]
  let mejorAlteracion = ALTERACION_POR_DEFECTO
  let mejorDistancia = Number.POSITIVE_INFINITY
  let mejorCoincideConPreferencia = false

  for (const paso of NOTAS_NATURALES) {
    const alteracion = ajustarAlteracion(clase - SEMITONOS_DESDE_DO_POR_PASO[paso])
    const distancia = Math.abs(alteracion)
    const coincideConPreferencia = alteracion === preferencia
    const esMejor =
      distancia < mejorDistancia ||
      (distancia === mejorDistancia && coincideConPreferencia && !mejorCoincideConPreferencia)

    if (esMejor) {
      mejorPaso = paso
      mejorAlteracion = alteracion
      mejorDistancia = distancia
      mejorCoincideConPreferencia = coincideConPreferencia
    }
  }

  return crearAlturaEscrita(numeroMidi, mejorPaso, mejorAlteracion)
}

/**
 * Describe una armadura con su tónica mayor y su número de alteraciones.
 *
 * @param fifths Armadura que se quiere describir.
 * @returns Texto breve, por ejemplo «Mi mayor · 4♯» o «Do mayor».
 */
export function describirArmadura(fifths: number): string {
  const armadura = normalizarArmadura(fifths)
  const tono = NOMBRES_TONICA_MAYOR[armadura] ?? 'Tonalidad desconocida'
  const cantidad = Math.abs(armadura)

  if (cantidad === 0) {
    return tono
  }

  return `${tono} · ${cantidad}${armadura > 0 ? '♯' : '♭'}`
}

/**
 * Reduce la diferencia entre dos clases de altura al intervalo equivalente de
 * menor valor absoluto (por ejemplo, 11 semitonos se interpreta como -1).
 *
 * @param diferencia Diferencia en semitonos entre una clase de altura y un paso.
 * @returns Diferencia ajustada al rango (-6, 6].
 */
function ajustarAlteracion(diferencia: number): number {
  return diferencia - Math.round(diferencia / CANTIDAD_SEMITONOS_OCTAVA) * CANTIDAD_SEMITONOS_OCTAVA
}

/**
 * Construye la altura escrita calculando la octava a partir del número MIDI.
 *
 * @param numeroMidi Número MIDI de la nota.
 * @param paso Paso natural elegido.
 * @param alteracion Alteración aplicada al paso.
 * @returns Altura escrita completa.
 */
function crearAlturaEscrita(numeroMidi: number, paso: NombrePaso, alteracion: number): AlturaEscrita {
  const octava =
    Math.floor(
      (numeroMidi - SEMITONOS_DESDE_DO_POR_PASO[paso] - alteracion) / CANTIDAD_SEMITONOS_OCTAVA,
    ) - DESPLAZAMIENTO_OCTAVA_MIDI

  return { paso, alteracion, octava }
}
