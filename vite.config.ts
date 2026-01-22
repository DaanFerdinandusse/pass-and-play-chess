import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    strictPort: true,
    // Disable HMR (no hot updates). Users can still manually refresh the page.
    hmr: false,
    // Allow all hosts (needed for E2B dynamic subdomains)
    allowedHosts: true,
  },
})
