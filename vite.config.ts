import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base './' hace que los archivos se pidan con rutas relativas, así la app
// funciona igual en GitHub Pages (jkrosser.github.io/vocably/) y en el APK.
export default defineConfig({
  base: './',
  plugins: [react()],
})
