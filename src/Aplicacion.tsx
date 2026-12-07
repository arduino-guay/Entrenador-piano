import { useState } from 'react'
import { Controles } from './components/Controles/Controles'
import { Metronomo } from './components/Metronomo/Metronomo'
import { TecladoVirtual } from './components/TecladoVirtual/TecladoVirtual'
import { VisorPartitura } from './components/VisorPartitura/VisorPartitura'
import { usePractica } from './hooks/usePractica'

/**
 * Componente raíz de la aplicación.
 *
 * Compone las tres zonas (doc/estilo.md):
 * 1. Barra superior compacta con controles y estado MIDI.
 * 2. Zona central dominante con la partitura.
 * 3. Zona inferior anclada con el teclado virtual.
 */
export function Aplicacion() {
  const practica = usePractica()
  const [tecladoVisible, establecerTecladoVisible] = useState(true)

  return (
    <div className="relative flex h-screen flex-col bg-fondo font-sans text-slate-200">
      <Controles
        bpm={practica.bpm}
        seleccionManos={practica.seleccionManos}
        transposicion={practica.transposicion}
        armaduraFifths={practica.armaduraFifths}
        estadoMidi={practica.estadoMidi}
        reproduciendo={practica.reproduciendo}
        hayPartitura={practica.timeline.length > 0}
        enEspera={practica.estadoPractica === 'espera'}
        preferenciasVista={practica.preferenciasVista}
        alCambiarBpm={practica.cambiarBpm}
        alCambiarManos={practica.cambiarManos}
        alCambiarTransposicion={practica.cambiarTransposicion}
        alSimplificarArmadura={practica.simplificarArmadura}
        alCargarArchivo={practica.cargarArchivo}
        alConectarMidi={practica.conectarMidi}
        alPrevisualizar={practica.previsualizar}
        alDetenerPrevisualizacion={practica.detenerPrevisualizacion}
        alIniciarEspera={practica.iniciarEspera}
        alDetener={practica.detener}
        alCambiarMostrarLetra={practica.establecerMostrarLetra}
        alCambiarMostrarAnotaciones={practica.establecerMostrarAnotaciones}
        alCambiarMostrarTitulo={practica.establecerMostrarTituloYCreditos}
      >
        <Metronomo
          activo={practica.metronomoActivo}
          subdivision={practica.subdivisionMetronomo}
          pulso={practica.pulsoMetronomo}
          alAlternar={practica.alternarMetronomo}
          alCambiarSubdivision={practica.cambiarSubdivisionMetronomo}
        />
      </Controles>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden p-2">
        {practica.xml ? (
          <VisorPartitura
            xml={practica.xml}
            timeline={practica.timeline}
            indiceEventoActual={practica.reproduciendo ? practica.indiceCursor : practica.indiceEventoActual}
            mostrarEncuentros={!practica.reproduciendo}
            preferenciasVista={practica.preferenciasVista}
            transposicion={practica.transposicion}
          />
        ) : (
          <EstadoVacio />
        )}

        {practica.error && (
          <div role="alert" className="absolute bottom-3 right-3 z-10 max-w-sm rounded-md bg-error px-3 py-2 text-sm text-white shadow-ambiental">
            {practica.error}
          </div>
        )}
      </main>

      <footer
        className={`${tecladoVisible ? 'h-[28%] min-h-24' : 'h-12'} shrink-0 border-t border-white/10 bg-panel px-2 py-1 shadow-ambiental-superior transition-[height]`}
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 justify-end">
            <button
              type="button"
              className="btn-tactil min-h-9"
              onClick={() => establecerTecladoVisible((visible) => !visible)}
              aria-controls="teclado-virtual"
              aria-expanded={tecladoVisible}
            >
              {tecladoVisible ? 'Ocultar teclado' : 'Mostrar teclado'}
            </button>
          </div>
          {tecladoVisible && (
            <div id="teclado-virtual" className="min-h-0 flex-1">
              <TecladoVirtual
                notasEsperadasDerecha={
                  practica.reproduciendo
                    ? practica.notasPrevisualizacion.derecha
                    : practica.notasEsperadasDerecha
                }
                notasEsperadasIzquierda={
                  practica.reproduciendo
                    ? practica.notasPrevisualizacion.izquierda
                    : practica.notasEsperadasIzquierda
                }
                notasAcertadas={practica.reproduciendo ? [] : practica.notasAcertadas}
                notasErroneas={practica.reproduciendo ? [] : practica.notasErroneas}
                teclasPulsadas={practica.reproduciendo ? [] : practica.teclasPulsadas}
                teclasEscala={practica.teclasEscala}
                mostrarEscala={practica.xml !== null}
              />
            </div>
          )}
        </div>
      </footer>

    </div>
  )
}

/**
 * Estado vacío mostrado cuando todavía no hay una partitura cargada.
 */
function EstadoVacio() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-md border border-white/10 bg-panel px-6 py-10 text-center">
      <IconoPartitura />
      <h2 className="text-base font-semibold text-slate-200">Carga una partitura para empezar</h2>
      <p className="text-sm text-slate-400">
        Importa un archivo MusicXML (.musicxml, .xml o .mxl) con el botón «Cargar» de la barra superior.
      </p>
    </div>
  )
}

/** Icono de partitura (nota musical dibujada). */
function IconoPartitura() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V5l9-2v12" />
      <ellipse cx="6.5" cy="18" rx="2.5" ry="2" fill="currentColor" stroke="none" />
      <ellipse cx="15.5" cy="15" rx="2.5" ry="2" fill="currentColor" stroke="none" />
    </svg>
  )
}
