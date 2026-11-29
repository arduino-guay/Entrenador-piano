import {
  ALTERACION_POR_DEFECTO,
  BPM_POR_DEFECTO_MUSICXML,
  NOTAS_NATURALES,
  PENTAGRAMA_POR_DEFECTO,
  PULSOS_POR_COMPAS_POR_DEFECTO_MUSICXML,
  VOZ_POR_DEFECTO,
} from '../constantes'
import type { NombrePaso } from '../tipos'
import type { AlturaParseada, CompasParseado, ElementoCompas, PartituraParseada } from './tipos'

/** Etiqueta que inserta DOMParser cuando el documento XML no es válido. */
const ETIQUETA_ERROR_PARSEO = 'parsererror'

/** Base numérica usada al convertir texto a entero. */
const BASE_NUMERICA = 10

/**
 * Analiza un documento MusicXML (*score-partwise*) y devuelve una partitura normalizada.
 *
 * Limitación documentada para el MVP: se asume una única `<part>` de gran pentagrama
 * (dos *staves*), el caso habitual en partituras de piano.
 *
 * @param textoXml Contenido XML de la partitura.
 * @returns Partitura parseada y normalizada.
 */
export function analizarMusicxml(textoXml: string): PartituraParseada {
  const documento = new DOMParser().parseFromString(textoXml, 'application/xml')

  if (documento.getElementsByTagName(ETIQUETA_ERROR_PARSEO).length > 0) {
    throw new Error('El archivo no es un documento XML válido.')
  }

  const titulo = extraerTitulo(documento)
  const pulsosPorNegra = extraerDivisiones(documento)
  const bpm = extraerTempo(documento)
  const armaduraFifths = extraerArmadura(documento)
  const pulsosPorCompas = extraerPulsosPorCompas(documento)
  const compases = extraerCompases(documento)

  const cantidadNotas = compases.reduce(
    (total, compas) => total + compas.elementos.filter((elemento) => !elemento.esSilencio).length,
    0,
  )

  return { titulo, pulsosPorNegra, compases, cantidadNotas, armaduraFifths, bpm, pulsosPorCompas }
}

/**
 * Extrae el título de la obra desde `work-title` o, en su defecto, `movement-title`.
 */
function extraerTitulo(documento: Document): string {
  return textoDeElemento(documento, 'work-title')
    ?? textoDeElemento(documento, 'movement-title')
    ?? 'Partitura sin título'
}

/**
 * Extrae las divisiones por negra del documento (primer `<divisions>`).
 */
function extraerDivisiones(documento: Document): number {
  const divisiones = textoDeElemento(documento, 'divisions')
  if (divisiones === undefined) {
    throw new Error('La partitura no define <divisions>.')
  }

  const valor = Number.parseInt(divisiones, BASE_NUMERICA)
  if (Number.isNaN(valor) || valor <= 0) {
    throw new Error(`El valor de <divisions> no es válido: "${divisiones}".`)
  }

  return valor
}

/**
 * Extrae la armadura de clave inicial (número de sostenidos/bemoles, `fifths`).
 * Por defecto 0 (Do mayor / La menor) si la partitura no la define.
 */
function extraerArmadura(documento: Document): number {
  const fifths = textoDeElemento(documento, 'fifths')
  if (fifths === undefined) {
    return ALTERACION_POR_DEFECTO
  }

  const valor = Number.parseInt(fifths, BASE_NUMERICA)
  return Number.isNaN(valor) ? ALTERACION_POR_DEFECTO : valor
}

/**
 * Extrae los pulsos por compás (numerador del compás) del primer `<time>`.
 * Por defecto 4/4 si la partitura no lo define o el valor no es válido.
 */
function extraerPulsosPorCompas(documento: Document): number {
  const pulsos = textoDeElemento(documento, 'beats')
  if (pulsos === undefined) {
    return PULSOS_POR_COMPAS_POR_DEFECTO_MUSICXML
  }

  const valor = Number.parseInt(pulsos, BASE_NUMERICA)
  return Number.isNaN(valor) || valor <= 0 ? PULSOS_POR_COMPAS_POR_DEFECTO_MUSICXML : valor
}

/**
 * Extrae el tempo (negras por minuto) del primer `<sound tempo="..."/>`.
 * Si la partitura no lo define, usa el tempo por defecto de MusicXML.
 */
function extraerTempo(documento: Document): number {
  const sonido = documento.getElementsByTagName('sound')[0]
  const tempo = sonido?.getAttribute('tempo')
  if (tempo === null || tempo === undefined) {
    return BPM_POR_DEFECTO_MUSICXML
  }

  const valor = Number.parseFloat(tempo)
  return Number.isNaN(valor) || valor <= 0 ? BPM_POR_DEFECTO_MUSICXML : valor
}

/**
 * Extrae todos los compases del documento en orden de aparición.
 */
function extraerCompases(documento: Document): CompasParseado[] {
  const compases: CompasParseado[] = []
  const medidas = documento.getElementsByTagName('measure')

  for (const medida of Array.from(medidas)) {
    compases.push({
      indice: compases.length + 1,
      elementos: extraerElementosDeCompas(medida),
    })
  }

  return compases
}

/**
 * Extrae los elementos rítmicos (notas y silencios) de un compás.
 */
function extraerElementosDeCompas(medida: Element): ElementoCompas[] {
  const elementos: ElementoCompas[] = []
  const notas = Array.from(medida.children).filter((hijo) => hijo.tagName === 'note')

  for (const nota of notas) {
    const esSilencio = nota.getElementsByTagName('rest').length > 0
    const esAcorde = nota.getElementsByTagName('chord').length > 0

    elementos.push({
      duracion: leerDuracion(nota),
      voz: leerEntero(nota, 'voice') ?? VOZ_POR_DEFECTO,
      pentagrama: leerEntero(nota, 'staff') ?? PENTAGRAMA_POR_DEFECTO,
      esAcorde,
      esSilencio,
      altura: esSilencio ? undefined : leerAltura(nota),
    })
  }

  return elementos
}

/**
 * Lee y valida la duración (en divisiones) de un elemento `<note>`.
 */
function leerDuracion(nota: Element): number {
  const duracion = textoDeElemento(nota, 'duration')
  if (duracion === undefined) {
    throw new Error('Una nota no define <duration>.')
  }

  const valor = Number.parseInt(duracion, BASE_NUMERICA)
  if (Number.isNaN(valor) || valor < 0) {
    throw new Error(`La duración de una nota no es válida: "${duracion}".`)
  }

  return valor
}

/**
 * Lee la altura (pitch) de una nota con validación de paso y octava.
 */
function leerAltura(nota: Element): AlturaParseada {
  const pitch = nota.getElementsByTagName('pitch')[0]
  if (!pitch) {
    throw new Error('Una nota sin <rest> tampoco define <pitch>.')
  }

  const pasoTexto = textoDeElemento(pitch, 'step')
  if (pasoTexto === undefined || !esPasoNatural(pasoTexto)) {
    throw new Error(`Paso de nota no válido: "${pasoTexto ?? 'vacío'}".`)
  }

  const octavaTexto = textoDeElemento(pitch, 'octave')
  if (octavaTexto === undefined) {
    throw new Error('Una nota no define <octave>.')
  }

  const alteracionTexto = textoDeElemento(pitch, 'alter')
  const alteracion = alteracionTexto === undefined
    ? ALTERACION_POR_DEFECTO
    : Number.parseInt(alteracionTexto, BASE_NUMERICA)

  return {
    paso: pasoTexto as NombrePaso,
    alteracion: Number.isNaN(alteracion) ? ALTERACION_POR_DEFECTO : alteracion,
    octava: Number.parseInt(octavaTexto, BASE_NUMERICA),
  }
}

/**
 * Comprueba si una cadena es un paso natural válido (C..B).
 */
function esPasoNatural(paso: string): paso is NombrePaso {
  return (NOTAS_NATURALES as readonly string[]).includes(paso)
}

/**
 * Lee un entero opcional de un elemento secundario (voice, staff, alter...).
 */
function leerEntero(padre: Element, nombre: string): number | undefined {
  const texto = textoDeElemento(padre, nombre)
  if (texto === undefined) {
    return undefined
  }

  const valor = Number.parseInt(texto, BASE_NUMERICA)
  return Number.isNaN(valor) ? undefined : valor
}

/**
 * Devuelve el texto recortado del primer elemento con el nombre indicado.
 */
function textoDeElemento(padre: Element | Document, nombre: string): string | undefined {
  const elementos = padre.getElementsByTagName(nombre)
  if (elementos.length === 0) {
    return undefined
  }

  const texto = elementos[0].textContent?.trim()
  return texto && texto.length > 0 ? texto : undefined
}
