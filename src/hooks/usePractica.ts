import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CANTIDAD_SEMITONOS_OCTAVA,
  PULSOS_POR_COMPAS_DEFECTO,
  SEGUNDOS_POR_MINUTO,
  SUBDIVISION_METRONOMO_DEFECTO,
  TECLA_VIRTUAL_INFERIOR,
  TECLA_VIRTUAL_SUPERIOR,
} from '../core/constantes'
import { ControladorPractica } from '../core/engine/controladorPractica'
import type { EstadoPractica } from '../core/engine/maquinaEstados'
import { Metronomo } from '../core/audio/metronomo'
import { ReproductorPartitura } from '../core/audio/reproductorPartitura'
import { SintetizadorPiano } from '../core/audio/sintetizadorPiano'
import { ServicioMidi } from '../core/midi/servicioMidi'
import { analizarMusicxml } from '../core/musicxml/analizadorMusicxml'
import { construirTimeline } from '../core/musicxml/constructorTimeline'
import { descomprimirMxl } from '../core/musicxml/descompresorMxl'
import { validarComplejidadPartitura, validarTamanioArchivo } from '../core/musicxml/validadorPartitura'
import { clasesDeEscalaMayor } from '../core/notas/escala'
import { numeroMidiDesdeNota } from '../core/notas/nota'
import { usarAlmacenAjustes } from '../store/ajustes'
import type { EventoMusical, Mano, PulsoMetronomo, SubdivisionMetronomo } from '../core/tipos'

/** Intervalo (ms) de actualización del cursor durante la previsualización. */
const INTERVALO_ACTUALIZACION_CURSOR_MS = 50

/**
 * Hook que orquesta la práctica: carga de partituras, motor de evaluación,
 * servicio MIDI y estado para la interfaz.
 */
export function usePractica() {
  const [xml, setXml] = useState<string | null>(null)
  const [timeline, setTimeline] = useState<EventoMusical[]>([])
  const [armaduraFifths, setArmaduraFifths] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [estadoMidi, setEstadoMidi] = useState('Sin MIDI')
  const [estadoPractica, setEstadoPractica] = useState<EstadoPractica>('reposo')
  const [notasEsperadas, setNotasEsperadas] = useState<number[]>([])
  const [notasEsperadasDerecha, setNotasEsperadasDerecha] = useState<number[]>([])
  const [notasEsperadasIzquierda, setNotasEsperadasIzquierda] = useState<number[]>([])
  const [notasAcertadas, setNotasAcertadas] = useState<number[]>([])
  const [notasErroneas, setNotasErroneas] = useState<number[]>([])
  const [indiceEventoActual, setIndiceEventoActual] = useState(0)
  const [teclasPulsadas, setTeclasPulsadas] = useState<number[]>([])
  const [reproduciendo, setReproduciendo] = useState(false)
  const [indiceCursor, setIndiceCursor] = useState(0)
  const [metronomoActivo, setMetronomoActivo] = useState(false)
  const [subdivisionMetronomo, setSubdivisionMetronomo] = useState<SubdivisionMetronomo>(
    SUBDIVISION_METRONOMO_DEFECTO,
  )
  const [pulsoMetronomo, setPulsoMetronomo] = useState<PulsoMetronomo | null>(null)
  const [pulsosPorCompas, setPulsosPorCompas] = useState(PULSOS_POR_COMPAS_DEFECTO)

  const controladorRef = useRef<ControladorPractica | null>(null)
  const teclasPulsadasRef = useRef<Set<number>>(new Set())
  const sintetizadorRef = useRef<SintetizadorPiano | null>(null)
  const reproductorRef = useRef<ReproductorPartitura | null>(null)
  const metronomoRef = useRef<Metronomo | null>(null)
  const intervaloRef = useRef<number | null>(null)
  const servicioMidiRef = useRef<ServicioMidi | null>(null)
  const cancelarMidiRef = useRef<(() => void) | null>(null)

  const bpm = usarAlmacenAjustes((estado) => estado.bpm)
  const seleccionManos = usarAlmacenAjustes((estado) => estado.seleccionManos)
  const margenSimultaneidadMs = usarAlmacenAjustes((estado) => estado.margenSimultaneidadMs)
  const establecerBpm = usarAlmacenAjustes((estado) => estado.establecerBpm)
  const establecerSeleccionManos = usarAlmacenAjustes((estado) => estado.establecerSeleccionManos)

  // Crea el metrónomo una sola vez, suscribe el indicador visual y limpia al desmontar.
  useEffect(() => {
    const metronomo = metronomoRef.current ?? new Metronomo()
    metronomoRef.current = metronomo
    const cancelar = metronomo.alPulso(setPulsoMetronomo)

    return () => {
      cancelar()
      metronomo.detener()
    }
  }, [])

  /** Refresca el estado derivado del controlador de práctica. */
  const sincronizar = useCallback(() => {
    const controlador = controladorRef.current
    if (!controlador) {
      setNotasEsperadas([])
      setNotasEsperadasDerecha([])
      setNotasEsperadasIzquierda([])
      setNotasAcertadas([])
      setNotasErroneas([])
      setIndiceEventoActual(0)
      setEstadoPractica('reposo')
      return
    }

    const pendientes = controlador.obtenerNotasPendientes()

    setEstadoPractica(controlador.obtenerEstado())
    setNotasEsperadas(pendientes.map(numeroMidiDesdeNota))
    setNotasEsperadasDerecha(
      pendientes.filter((nota) => nota.mano === 'derecha').map(numeroMidiDesdeNota),
    )
    setNotasEsperadasIzquierda(
      pendientes.filter((nota) => nota.mano === 'izquierda').map(numeroMidiDesdeNota),
    )
    setNotasAcertadas(controlador.obtenerNotasAcertadas().map(numeroMidiDesdeNota))
    setNotasErroneas(controlador.obtenerNotasErroneas())
    setIndiceEventoActual(controlador.obtenerIndiceEventoActual())
  }, [])

  /** Teclas del rango visible que pertenecen a la escala de la armadura (RF-06.2). */
  const teclasEscala = useMemo(() => {
    const clases = new Set(clasesDeEscalaMayor(armaduraFifths))
    const teclas: number[] = []

    for (let midi = TECLA_VIRTUAL_INFERIOR; midi <= TECLA_VIRTUAL_SUPERIOR; midi++) {
      if (clases.has(midi % CANTIDAD_SEMITONOS_OCTAVA)) {
        teclas.push(midi)
      }
    }

    return teclas
  }, [armaduraFifths])

  /** Notas del evento actual de previsualización, separadas por mano. */
  const notasPrevisualizacion = useMemo<{ derecha: number[]; izquierda: number[] }>(() => {
    const evento = timeline[indiceCursor]
    if (!evento) {
      return { derecha: [], izquierda: [] }
    }

    return {
      derecha: evento.notas.filter((nota) => nota.mano === 'derecha').map(numeroMidiDesdeNota),
      izquierda: evento.notas.filter((nota) => nota.mano === 'izquierda').map(numeroMidiDesdeNota),
    }
  }, [timeline, indiceCursor])

  const cargarXml = useCallback(
    (texto: string) => {
      try {
        const partitura = analizarMusicxml(texto)
        const validacion = validarComplejidadPartitura(partitura)
        if (!validacion.esValida) {
          setError(validacion.errores.join(' '))
          return
        }

        const eventos = construirTimeline(partitura)
        const controlador = new ControladorPractica(eventos, margenSimultaneidadMs)
        controlador.establecerSeleccionManos(seleccionManos)
        controladorRef.current = controlador
        teclasPulsadasRef.current.clear()
        setTeclasPulsadas([])

        const pendientes = controlador.obtenerNotasPendientes()

        setXml(texto)
        setTimeline(eventos)
        setArmaduraFifths(partitura.armaduraFifths)
        setPulsosPorCompas(partitura.pulsosPorCompas)
        metronomoRef.current?.establecerPulsosPorCompas(partitura.pulsosPorCompas)
        metronomoRef.current?.establecerBpm(partitura.bpm)
        establecerBpm(partitura.bpm)
        setError(null)
        setEstadoPractica(controlador.obtenerEstado())
        setNotasEsperadas(pendientes.map(numeroMidiDesdeNota))
        setNotasEsperadasDerecha(
          pendientes.filter((nota) => nota.mano === 'derecha').map(numeroMidiDesdeNota),
        )
        setNotasEsperadasIzquierda(
          pendientes.filter((nota) => nota.mano === 'izquierda').map(numeroMidiDesdeNota),
        )
        setNotasAcertadas([])
        setNotasErroneas([])
        setIndiceEventoActual(controlador.obtenerIndiceEventoActual())
      } catch (error) {
        setError(error instanceof Error ? error.message : 'No se pudo cargar la partitura.')
      }
    },
    [seleccionManos, margenSimultaneidadMs, establecerBpm],
  )

  const cargarArchivo = useCallback(
    async (archivo: File) => {
      const validacion = validarTamanioArchivo(archivo.size)
      if (!validacion.esValida) {
        setError(validacion.errores.join(' '))
        return
      }

      try {
        const texto = archivo.name.toLowerCase().endsWith('.mxl')
          ? await descomprimirMxl(await archivo.arrayBuffer())
          : await archivo.text()

        cargarXml(texto)
      } catch (error) {
        setError(error instanceof Error ? error.message : 'No se pudo leer el archivo.')
      }
    },
    [cargarXml],
  )

  const conectarMidi = useCallback(async () => {
    try {
      const sintetizador = sintetizadorRef.current ?? new SintetizadorPiano()
      sintetizadorRef.current = sintetizador
      await sintetizador.iniciar()

      const servicio = servicioMidiRef.current ?? new ServicioMidi()
      servicioMidiRef.current = servicio
      await servicio.iniciar()

      const entradas = servicio.obtenerEntradas()
      setEstadoMidi(entradas.length > 0 ? entradas.join(', ') : 'MIDI conectado (sin entradas)')

      cancelarMidiRef.current?.()
      cancelarMidiRef.current = servicio.suscribirNotas((nota) => {
        if (nota.esPulsacion) {
          sintetizador.tocarNota(nota.numeroNota)
          teclasPulsadasRef.current.add(nota.numeroNota)
          controladorRef.current?.registrarPulsacion(nota.numeroNota)
        } else {
          sintetizador.soltarNota(nota.numeroNota)
          teclasPulsadasRef.current.delete(nota.numeroNota)
          controladorRef.current?.registrarSoltada(nota.numeroNota)
        }
        setTeclasPulsadas(Array.from(teclasPulsadasRef.current))
        sincronizar()
      })
    } catch (error) {
      setEstadoMidi('Error al conectar MIDI')
      setError(error instanceof Error ? error.message : 'No se pudo conectar el teclado MIDI.')
    }
  }, [sincronizar])

  const detenerPrevisualizacion = useCallback(() => {
    if (intervaloRef.current !== null) {
      window.clearInterval(intervaloRef.current)
      intervaloRef.current = null
    }
    reproductorRef.current?.detener()
    setReproduciendo(false)
  }, [])

  const iniciarEspera = useCallback(() => {
    detenerPrevisualizacion()

    teclasPulsadasRef.current.clear()
    setTeclasPulsadas([])
    controladorRef.current?.iniciarModoEspera()
    sincronizar()
  }, [detenerPrevisualizacion, sincronizar])

  const detener = useCallback(() => {
    teclasPulsadasRef.current.clear()
    setTeclasPulsadas([])
    controladorRef.current?.detener()
    sincronizar()
  }, [sincronizar])

  const previsualizar = useCallback(async () => {
    if (reproduciendo || timeline.length === 0) {
      return
    }

    try {
      const sintetizador = sintetizadorRef.current ?? new SintetizadorPiano()
      sintetizadorRef.current = sintetizador
      await sintetizador.iniciar()

      const reproductor = reproductorRef.current ?? new ReproductorPartitura(sintetizador)
      reproductorRef.current = reproductor
      reproductor.establecerTimeline(timeline)
      reproductor.reproducir(bpm)

      setReproduciendo(true)
      setIndiceCursor(0)

      const inicioMs = performance.now()
      const pulsosPorSegundo = bpm / SEGUNDOS_POR_MINUTO

      intervaloRef.current = window.setInterval(() => {
        const transcurridos = ((performance.now() - inicioMs) / 1000) * pulsosPorSegundo
        let indiceActual = 0

        for (let indice = 0; indice < timeline.length; indice++) {
          const onset = timeline[indice].onsetEnPulsos ?? timeline[indice].instante.pulsos
          if (onset <= transcurridos) {
            indiceActual = indice
          } else {
            break
          }
        }

        setIndiceCursor(indiceActual)
      }, INTERVALO_ACTUALIZACION_CURSOR_MS)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo reproducir la partitura.')
    }
  }, [reproduciendo, timeline, bpm])

  const cambiarBpm = useCallback(
    (nuevoBpm: number) => {
      establecerBpm(nuevoBpm)
      metronomoRef.current?.establecerBpm(nuevoBpm)
    },
    [establecerBpm],
  )

  const cambiarManos = useCallback(
    (manos: Mano) => {
      establecerSeleccionManos(manos)
      controladorRef.current?.establecerSeleccionManos(manos)
      sincronizar()
    },
    [establecerSeleccionManos, sincronizar],
  )

  /**
   * Alterna el metrónomo: crea el contexto de audio en el gesto del usuario y
   * arranca o detiene la secuencia de clicks con los ajustes actuales.
   */
  const alternarMetronomo = useCallback(async () => {
    const metronomo = metronomoRef.current ?? new Metronomo()
    metronomoRef.current = metronomo

    if (metronomo.estaActivo()) {
      metronomo.detener()
      setMetronomoActivo(false)
      setPulsoMetronomo(null)
      return
    }

    try {
      await metronomo.iniciarContexto()
      metronomo.establecerBpm(bpm)
      metronomo.establecerSubdivision(subdivisionMetronomo)
      metronomo.establecerPulsosPorCompas(pulsosPorCompas)
      metronomo.arrancar()
      setMetronomoActivo(true)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo iniciar el metrónomo.')
    }
  }, [bpm, subdivisionMetronomo, pulsosPorCompas])

  /**
   * Cambia la subdivisión del metrónomo y la aplica en caliente.
   */
  const cambiarSubdivisionMetronomo = useCallback((subdivision: SubdivisionMetronomo) => {
    setSubdivisionMetronomo(subdivision)
    metronomoRef.current?.establecerSubdivision(subdivision)
  }, [])

  return {
    xml,
    timeline,
    error,
    estadoMidi,
    estadoPractica,
    notasEsperadas,
    notasEsperadasDerecha,
    notasEsperadasIzquierda,
    notasAcertadas,
    notasErroneas,
    teclasPulsadas,
    notasPrevisualizacion,
    indiceEventoActual,
    teclasEscala,
    bpm,
    seleccionManos,
    cargarArchivo,
    conectarMidi,
    iniciarEspera,
    detener,
    previsualizar,
    detenerPrevisualizacion,
    reproduciendo,
    indiceCursor,
    cambiarBpm,
    cambiarManos,
    metronomoActivo,
    subdivisionMetronomo,
    pulsoMetronomo,
    alternarMetronomo,
    cambiarSubdivisionMetronomo,
  }
}
