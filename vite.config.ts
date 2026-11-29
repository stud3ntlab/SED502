import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Das React-Plugin übersetzt JSX und lädt Änderungen im Dev-Server sofort neu
export default defineConfig({
  plugins: [react()],
})
