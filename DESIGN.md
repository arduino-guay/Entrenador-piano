---
name: Entrenador de Piano
description: Entrenador local y anónimo de piano para leer partituras y coordinar ambas manos.
colors:
  fondo: "#0f1115"
  panel: "#171a21"
  lienzo: "#f8f7f2"
  tinta: "#14171f"
  texto-suave: "#e2e8f0"
  texto-atenuado: "#94a3b8"
  blanco: "#ffffff"
  pizarra-clara: "#334155"
  acierto: "#22c55e"
  pendiente: "#f59e0b"
  error: "#ef4444"
  silencio: "#6b7280"
  nota-do: "#8b4513"
  nota-re: "#ef4444"
  nota-mi: "#f97316"
  nota-fa: "#eab308"
  nota-sol: "#22c55e"
  nota-la: "#3b82f6"
  nota-si: "#8b5cf6"
  tecla-blanca: "#f8fafc"
  tecla-negra: "#111827"
  esperada-derecha: "#3b82f6"
  esperada-izquierda: "#ec4899"
  escala-blanca: "#a5f3fc"
  escala-negra: "#0e7490"
typography:
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Inter', 'Plus Jakarta Sans', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Inter', 'Plus Jakarta Sans', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Inter', 'Plus Jakarta Sans', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  md: "6px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
components:
  button-tactil:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto-suave}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "44px"
  button-tactil-hover:
    backgroundColor: "#334155"
    textColor: "{colors.texto-suave}"
    rounded: "{rounded.md}"
  select:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto-suave}"
    rounded: "{rounded.md}"
    height: "44px"
---

# Design System: Entrenador de Piano

## Overview

**Creative North Star: "El Taller del Pianista"**

La interfaz es el banco de trabajo del pianista: un atril iluminado (el lienzo claro de la partitura) en medio de una sala en penumbra (los neutros pizarra). Todo lo que no es partitura retrocede; lo que importa —la lectura y la coordinación bimanual— queda en primer plano.

Personalidad instrumental y sobria: una herramienta de estudio precisa, sin ornamento. Los controles son táctiles y seguros, pensados para tocarse en una tablet apaisada sin apartar la vista del pentagrama. El feedback (acierto, pendiente, error) es inmediato pero contenido, reservado a tres colores que nunca decoran.

Dirección aplicada: sombras ambientales suaves que separan la partitura (el atril) del fondo; los neutros se entibiarán hacia la madera/marfil en una pasada posterior (valores a definir). No existe logotipo ni activos de marca: no inventarlos.

**Key Characteristics:**

- Atril luminoso sobre sala en penumbra (lienzo claro, neutros oscuros).
- Instrumental y sobrio; la partitura es el único protagonista.
- Controles táctiles amplios (≥44 px) para tablet apaisada.
- Semántica reservada: verde/ámbar/rojo solo para feedback.
- Números tabulares para BPM, compases y milisegundos.

## Colors

Paleta *Studio Dark* de bajo deslumbramiento: neutros pizarra para la sala, marfil para el atril y un mapa de 7 colores de nota como única identidad cromática. La semántica de feedback queda estrictamente separada.

### Neutros

- **Pizarra Profunda** (#0f1115): fondo general de la aplicación; reduce el deslumbramiento y la halación en sesiones largas.
- **Panel de Estudio** (#171a21): superficies elevadas — barra superior y zona inferior del teclado.
- **Marfil del Atril** (#f8f7f2): lienzo de la partitura; alto contraste con la tinta.
- **Tinta** (#14171f): tinta de la partitura y texto oscuro sobre el lienzo.
- **Texto Suave** (#e2e8f0): texto principal sobre neutros oscuros.
- **Texto Atenuado** (#94a3b8): metadatos y estado MIDI.
- **Blanco** (#ffffff): texto sobre superficies de color (selección, toasts) y trazo de tecla pulsada.
- **Pizarra Clara** (#334155): estado hover de botones y pulgar de las barras de desplazamiento.

### Semántica de feedback (reservada)

- **Verde Acierto** (#22c55e): notas acertadas.
- **Ámbar Pendiente** (#f59e0b): notas pendientes.
- **Rojo Error** (#ef4444): errores MIDI.
- **Gris Silencio** (#6b7280): silencios en el coloreado de la partitura.

### Los 7 colores de nota (mapa)

- **Do — Marrón Madera** (#8b4513)
- **Re — Rojo Señal** (#ef4444)
- **Mi — Naranja Cálido** (#f97316)
- **Fa — Amarillo Ámbar** (#eab308)
- **Sol — Verde Práctica** (#22c55e)
- **La — Azul Lectura** (#3b82f6)
- **Si — Violeta Encuentro** (#8b5cf6)

### Colores de teclado (estado de tecla)

- **Tecla Blanca** (#f8fafc) · **Tecla Negra** (#111827): teclas en reposo.
- **Esperada Derecha** (#3b82f6) · **Esperada Izquierda** (#ec4899): teclas esperadas por mano.
- **Escala Blanca** (#a5f3fc) · **Escala Negra** (#0e7490): notas de la armadura.

### Named Rules

**The Reserved Semantics Rule.** Verde, ámbar y rojo están reservados en exclusiva al feedback (acierto, pendiente, error). Nunca decoran.

**The One Color Per Note Rule.** Los 7 colores se asignan a la nota natural (Do–Si); la alteración y la octava nunca cambian el color de la nota base.

**The Legibility Rule.** Sobre el lienzo, los 7 colores se suavizan ligeramente (o llevan un borde sutil) para no competir con la tinta. Los valores actuales son los por defecto de `constantes.ts`; el suavizado se aplica en la próxima pasada.

**The Warm-Wood Direction.** Los neutros se entibiarán levemente hacia la madera/marfil (valores a definir en la próxima pasada); los actuales son la base implementada.

## Typography

**Tipo única:** sans-serif del sistema (`system-ui`, *Segoe UI*, Roboto, *Inter*, *Plus Jakarta Sans*). Sin fuente display; la legibilidad manda.

**Character:** moderna y humanista, limpia y discreta; el texto acompaña a la partitura, nunca compite con ella.

### Hierarchy

- **Title** (600, 1rem, 1.4): título de la aplicación y encabezados de sección.
- **Body** (400, 0.875rem, 1.5): texto de controles e interacciones.
- **Label** (400, 0.75rem, 1.4): metadatos, estado MIDI y notas al pie.

### Named Rules

**The Fixed Numbers Rule.** BPM, compases y milisegundos usan siempre `font-variant-numeric: tabular-nums` para que no "bailen" horizontalmente al cambiar de valor.

## Layout

Tres zonas verticales (doc/estilo.md):

1. **Barra superior compacta** (1 fila, `flex-wrap`): selector de partitura, modo/manos/BPM, acciones de transporte y estado MIDI.
2. **Zona central dominante — la partitura**: ocupa ~55–65 % del alto de pantalla; lienzo claro con scroll interno y capa SVG de cursores.
3. **Zona inferior anclada — el teclado virtual**: ocupa ~25–30 % del alto, ancho completo.

*Landscape-first* para tablet Android (también escritorio). Densidad ajustada con ritmo de 4/8/12 px (`gap-1/2`, `padding-2/3`). Objetivos táctiles ≥44 px (`min-h-11`, `min-w-11`).

## Elevation & Depth

Dirección elegida y aplicada: **sombras ambientales suaves**. La profundidad se expresa con sombras de desplazamiento sutil y desenfoque suave; los bordes finos de los controles son definición, no elevación.

### Shadow Vocabulary

- **Ambiental Suave** (`box-shadow: 0 4px 16px rgba(0,0,0,0.4)`): separa la barra superior del fondo.
- **Ambiental Superior** (`box-shadow: 0 -4px 16px rgba(0,0,0,0.4)`): separa la barra inferior del fondo.
- **Atril** (`box-shadow: 0 10px 36px rgba(0,0,0,0.5)`): levanta el lienzo de la partitura sobre la sala en penumbra.

### Named Rules

**The Soft-Ambient Direction.** La profundidad se expresa con sombras ambientales suaves, no con bordes duros; los bordes finos de los controles son definición, no elevación.

## Shapes

- Radio uniforme de **6px** (`rounded-md`) en botones, selects, lienzo y toasts.
- Bordes finos (1px, `white/15`) en controles sobre neutros oscuros.
- Sin esquinas duras ni formas de píldora; geometría rectangular tranquila.

## Components

### Botones

- **Shape:** radio 6px, objetivo táctil mínimo 44×44 px.
- **Táctil (`btn-tactil`):** fondo pizarra, texto suave, anillo `white/15`, padding 8/12px.
- **Hover:** pizarra más clara (#334155). **Focus:** anillo azul visible. **Disabled:** opacidad 0.4.

### Selects

- Misma base que los botones: fondo pizarra, texto suave, radio 6px, altura mínima 44px.

### Stepper de BPM

- Botones `−`/`+` táctiles flanqueando un valor tabular centrado (ancho fijo para no desplazar).

### Toast de error

- Fondo rojo error, texto blanco, radio 6px, padding 8/12px; aparece abajo a la derecha.

### Lienzo de partitura

- Marfil claro, radio 6px, scroll interno; render SVG de OpenSheetMusicDisplay con el mapa de 7 colores.

### Teclado virtual (firma)

- SVG con teclas blancas (#f8fafc) y negras (#111827) de proporciones reales; esperadas por mano (azul derecha, rosa izquierda), acierto verde, error rojo, escala cian.

## Do's and Don'ts

### Do:

- **Do** usar objetivos táctiles ≥44 px y espaciados para tablet.
- **Do** usar `tabular-nums` en BPM, compases y milisegundos.
- **Do** reservar verde/ámbar/rojo al feedback de práctica.
- **Do** mantener la partitura como zona dominante (~55–65 % del alto).
- **Do** mantener lienzo claro con tinta oscura para la lectura.

### Don't:

- **Don't** usar verde/ámbar/rojo de forma decorativa.
- **Don't** dejar que los 7 colores coincidan visualmente con el verde/rojo de feedback sobre la partitura; suavizarlos o perfilarlos.
- **Don't** usar negro puro (#000000) para fondos.
- **Don't** meter menús laterales anchos que aplasten el pentagrama.
- **Don't** usar *sliders* finos para BPM/compases; usar botones `−`/`+`.
- **Don't** inventar logotipo ni activos de marca (no definidos aún).
