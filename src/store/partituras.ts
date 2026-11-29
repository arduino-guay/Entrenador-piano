import { del, get, keys, set } from 'idb-keyval'

/** Prefijo usado en IndexedDB para distinguir las partituras importadas. */
const PREFIJO_CLAVE_PARTITURA = 'partitura:'

/**
 * Guarda una partitura importada (texto MusicXML) en IndexedDB.
 *
 * @param nombre Nombre identificador de la partitura.
 * @param contenido Contenido XML de la partitura.
 */
export async function guardarPartitura(nombre: string, contenido: string): Promise<void> {
  await set(PREFIJO_CLAVE_PARTITURA + nombre, contenido)
}

/**
 * Recupera el contenido de una partitura guardada.
 *
 * @param nombre Nombre identificador de la partitura.
 * @returns Contenido XML, o `undefined` si no existe.
 */
export async function obtenerPartitura(nombre: string): Promise<string | undefined> {
  return get<string>(PREFIJO_CLAVE_PARTITURA + nombre)
}

/**
 * Elimina una partitura guardada.
 */
export async function eliminarPartitura(nombre: string): Promise<void> {
  await del(PREFIJO_CLAVE_PARTITURA + nombre)
}

/**
 * Devuelve los nombres de las partituras guardadas.
 */
export async function obtenerNombresPartituras(): Promise<string[]> {
  const claves = await keys()

  return claves
    .filter(
      (clave): clave is string =>
        typeof clave === 'string' && clave.startsWith(PREFIJO_CLAVE_PARTITURA),
    )
    .map((clave) => clave.slice(PREFIJO_CLAVE_PARTITURA.length))
}
