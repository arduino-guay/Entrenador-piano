import type { PreferenciasVistaPartitura } from '../../core/musicxml/limpiadorPartitura'

/** Descripción accesible de cada botón de presentación. */
const DESCRIPCIONES = {
  letra: 'Mostrar u ocultar la letra de las notas',
  anotaciones: 'Mostrar u ocultar las anotaciones de expresión (dinámicas, matices, pedales)',
  titulo: 'Mostrar u ocultar el título y los créditos de la partitura',
} as const

interface PropsGrupoVista {
  preferencias: PreferenciasVistaPartitura
  alCambiarLetra: (mostrar: boolean) => void
  alCambiarAnotaciones: (mostrar: boolean) => void
  alCambiarTitulo: (mostrar: boolean) => void
}

/**
 * Conmutadores de presentación de la partitura (RF-10).
 *
 * Tres botones táctiles con estado `aria-pressed` indican si el elemento está
 * visible. Se eligió este formato (en lugar de un menú emergente) por ser directo
 * con el dedo en una tablet y por no ocupar espacio vertical.
 *
 * @param props Preferencias activas y sus manejadores de cambio.
 */
export function GrupoVista({
  preferencias,
  alCambiarLetra,
  alCambiarAnotaciones,
  alCambiarTitulo,
}: PropsGrupoVista) {
  return (
    <div
      role="group"
      aria-label="Elementos visibles de la partitura"
      className="flex items-center gap-1"
    >
      <BotonVista
        etiqueta="Letra"
        descripcion={DESCRIPCIONES.letra}
        activo={preferencias.mostrarLetra}
        alAlternar={() => alCambiarLetra(!preferencias.mostrarLetra)}
      />
      <BotonVista
        etiqueta="Matices"
        descripcion={DESCRIPCIONES.anotaciones}
        activo={preferencias.mostrarAnotaciones}
        alAlternar={() => alCambiarAnotaciones(!preferencias.mostrarAnotaciones)}
      />
      <BotonVista
        etiqueta="Título"
        descripcion={DESCRIPCIONES.titulo}
        activo={preferencias.mostrarTituloYCreditos}
        alAlternar={() => alCambiarTitulo(!preferencias.mostrarTituloYCreditos)}
      />
    </div>
  )
}

interface PropsBotonVista {
  etiqueta: string
  descripcion: string
  activo: boolean
  alAlternar: () => void
}

/**
 * Botón conmutable que refleja visualmente si un elemento de la partitura está visible.
 *
 * @param props Etiqueta visible, descripción accesible, estado y acción de alternado.
 */
function BotonVista({ etiqueta, descripcion, activo, alAlternar }: PropsBotonVista) {
  return (
    <button
      type="button"
      className="btn-tactil btn-alternable"
      aria-pressed={activo}
      aria-label={descripcion}
      title={descripcion}
      onClick={alAlternar}
    >
      {etiqueta}
    </button>
  )
}
