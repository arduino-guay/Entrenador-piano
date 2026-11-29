import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './indice.css'
import { Aplicacion } from './Aplicacion'

/**
 * Punto de entrada de la aplicación.
 * Monta el componente raíz sobre el elemento con id "raiz" definido en index.html.
 */
const elementoRaiz = document.getElementById('raiz')

if (!elementoRaiz) {
  throw new Error('No se encontró el elemento raíz de la aplicación (id="raiz").')
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <Aplicacion />
  </StrictMode>,
)
