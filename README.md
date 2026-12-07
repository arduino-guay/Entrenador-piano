# Entrenador Web de Piano

Aplicación web para practicar lectura de partituras MusicXML y coordinación entre las dos manos. Está pensada para estudiantes de piano y funciona íntegramente en el navegador: no requiere cuentas, backend ni almacenamiento remoto.

La partitura es el centro de la práctica. El alumno puede seguir los eventos musicales, recibir feedback a partir de un teclado MIDI y usar ayudas visuales para reconocer notas y anticipar encuentros entre ambas manos.

## Funcionalidades

- Importación de partituras propias en `.musicxml`, `.xml` y `.mxl`, con validación de tamaño y complejidad.
- Renderizado de la partitura mediante OpenSheetMusicDisplay y marcas visuales para los encuentros bimanuales.
- Modo de práctica en espera: el avance se detiene hasta completar las notas requeridas del evento actual.
- Entrada MIDI en tiempo real con evaluación de Note On y feedback de notas acertadas o erróneas. Note Off actualiza el estado visual de las teclas, pero todavía no se evalúa la duración.
- Previsualización sonora a BPM configurable y metrónomo visual y sonoro con subdivisiones.
- Selección de mano derecha, izquierda o ambas; teclado virtual con notas esperadas, estado de pulsación y escala de la armadura.
- Transporte de tonalidad con un *spin* de ±6 semitonos y un botón «Simplificar» que busca la armadura con menos alteraciones. El visor transporta con la API de OpenSheetMusicDisplay y el motor transpone la línea de tiempo, de modo que el teclado, la previsualización y la evaluación trabajan en el tono transportado.
- Teclado virtual plegable para ampliar el área de partitura, especialmente útil en tablets.
- Coloreado de la partitura por las siete notas naturales, sin cambiar el color por alteración u octava.
- Preferencias guardadas en `localStorage` y partituras importadas guardadas en IndexedDB.

## Estado del proyecto

El núcleo de práctica y la interfaz principal están implementados. Estas funciones siguen pendientes o en evolución:

- Modo continuo sincronizado a tempo y evaluación mediante ventana temporal.
- Repetición en bucle de un rango de compases.
- Biblioteca integrada de ejercicios MusicXML.
- Personalización de los siete colores.
- Evaluación de duración y dinámica de las notas, impresión configurable y mantenimiento de pantalla activa.

El detalle del progreso está en [doc/fases.md](doc/fases.md). La especificación funcional y los criterios del producto están en [doc/requerimientos.md](doc/requerimientos.md) y [PRODUCT.md](PRODUCT.md).

## Requisitos

- Node.js y npm para desarrollo y pruebas.
- Navegador moderno con Web MIDI y Web Audio. Chrome o Edge de escritorio son opciones habituales; en Android se requiere un navegador compatible y un dispositivo MIDI accesible.
- HTTPS para usar Web MIDI en un despliegue. `localhost` también se considera un contexto seguro durante el desarrollo.
- Una interacción del usuario, como un toque o clic, puede ser necesaria para conceder acceso MIDI y habilitar el audio.

La aplicación está diseñada para escritorio y tablets Android, priorizando el uso apaisado en tablet. iOS/iPadOS no forma parte del alcance actual.

## Desarrollo

Instala las dependencias y arranca el servidor local:

```bash
npm install
npm run dev
```

Comandos disponibles:

```bash
npm test       # Ejecuta las pruebas con Vitest
npm run build  # Comprueba TypeScript y genera la aplicación estática en dist/
npm run preview # Sirve localmente la build de producción
```

La carpeta `dist/` se puede publicar en un hosting estático con HTTPS. No hay servidor de aplicación que desplegar.

## Estructura del código

```text
src/
├── components/   # Controles, metrónomo, teclado virtual y visor de partitura
├── core/
│   ├── audio/    # Síntesis, previsualización y metrónomo
│   ├── engine/   # Evaluación MIDI, estados y control de práctica
│   ├── midi/     # Acceso a Web MIDI y filtrado de mensajes
│   ├── musicxml/ # Análisis, validación, descompresión y timeline
│   └── notas/    # Representación y escala musical
├── hooks/        # Integración entre la interfaz y el motor de práctica
└── store/        # Preferencias y persistencia local

doc/             # Requerimientos, arquitectura, estilo y fases del proyecto
```

La lógica musical está separada de la interfaz React: MusicXML se convierte en un timeline interno, el motor evalúa los eventos y los componentes muestran el estado resultante. La entrada MIDI y la reproducción usan APIs del navegador; la persistencia se mantiene local.