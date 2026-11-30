import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`            -> build biasa (folder dist/) untuk hosting
// `SINGLE=1 npm run build`   -> satu fail HTML sahaja (untuk pratonton pantas)
export default defineConfig({
  plugins: [react(), ...(process.env.SINGLE ? [viteSingleFile()] : [])],
  build: { target: 'es2019', cssMinify: true },
})
