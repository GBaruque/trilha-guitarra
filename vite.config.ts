import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: funciona no GitHub Pages (/trilha-guitarra/) e localmente
export default defineConfig({
  base: './',
  plugins: [react()],
})
