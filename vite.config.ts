import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Configuración de Vite: React para JSX y Tailwind CSS v4 como plugin nativo.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
